#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const JSIGN_VERSION = '7.7';
const JSIGN_URL = `https://github.com/ebourg/jsign/releases/download/${JSIGN_VERSION}/jsign-${JSIGN_VERSION}.jar`;
const TIMESTAMP_URL = 'http://timestamp.digicert.com';
const WINDOWS_DOWNLOADS = ['MedNexa-Setup.exe', 'MedNexa.msi'];
const ALL_DOWNLOADS = [...WINDOWS_DOWNLOADS, 'MedNexa-Android.apk'];

const windowsDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(windowsDir, '../..');
const buildRoot = join(windowsDir, '.build');
const toolsDir = join(windowsDir, '.cache');
const appStage = join(buildRoot, 'app');
const nsisStage = join(buildRoot, 'nsis');
const msiStage = join(buildRoot, 'msi');
const downloadsDir = join(repoRoot, 'public', 'downloads');
const footerFile = join(repoRoot, 'src', 'components', 'Footer.js');
const jsignJar = process.env.JSIGN_JAR || join(toolsDir, `jsign-${JSIGN_VERSION}.jar`);

const signingEnvFile = join(windowsDir, '.env.signing');
if (existsSync(signingEnvFile)) process.loadEnvFile(signingEnvFile);

const flags = new Set(process.argv.slice(2));
if (flags.has('--help') || flags.has('-h')) {
  console.log(`Usage: node native/windows/build.mjs [--unsigned] [--no-publish]

Builds MedNexa for Windows (app, NSIS setup, MSI) and Authenticode-signs
MedNexa.exe, MedNexa-Setup.exe and MedNexa.msi.

Signing is configured with environment variables (see native/windows/README.md):
  Azure Trusted Signing : AZURE_TRUSTED_SIGNING_ENDPOINT, _ACCOUNT, _PROFILE (+ AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET or AZURE_TRUSTED_SIGNING_TOKEN)
  PFX certificate       : WINDOWS_SIGN_PFX (or WINDOWS_SIGN_PFX_BASE64) + WINDOWS_SIGN_PFX_PASSWORD
  Any jsign store       : WINDOWS_SIGN_STORE, WINDOWS_SIGN_KEYSTORE, WINDOWS_SIGN_ALIAS, WINDOWS_SIGN_STOREPASS, WINDOWS_SIGN_TSAURL

  --unsigned    allow a release build without signing credentials
  --no-publish  keep artifacts in native/windows/.build; do not copy to public/downloads or edit Footer.js`);
  process.exit(0);
}

const allowUnsigned = flags.has('--unsigned');
const publishToSite = !flags.has('--no-publish');
const exeSuffix = process.platform === 'win32' ? '.exe' : '';
const dotnet = process.env.DOTNET || 'dotnet';
const makensis = process.env.MAKENSIS || 'makensis';
const wixl = process.env.WIXL || 'wixl';
const java = process.env.JAVA || (process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', `java${exeSuffix}`) : 'java');

function requireTool(label, command, args, hint) {
  const result = spawnSync(command, args, { stdio: 'pipe', encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    throw new Error(`${label} is required but "${command}" could not be run. ${hint}`);
  }
}

function maskArgs(args) {
  return args.map((arg, index) => {
    if (index > 0 && args[index - 1] === '--storepass' && !arg.startsWith('env:') && !arg.startsWith('file:')) {
      return '<hidden>';
    }
    return arg;
  });
}

function run(label, command, args, options = {}) {
  console.log(`\n> ${label}`);
  console.log(`  $ ${[command, ...maskArgs(args)].join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw new Error(`${label} failed to start: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${label} failed with exit code ${result.status}`);
}

function resolveSigning() {
  const env = process.env;

  if (env.WINDOWS_SIGN_STORE) {
    if (!env.WINDOWS_SIGN_KEYSTORE) throw new Error('WINDOWS_SIGN_KEYSTORE is required when WINDOWS_SIGN_STORE is set.');
    return {
      label: `jsign store ${env.WINDOWS_SIGN_STORE}`,
      args: [
        '--storetype', env.WINDOWS_SIGN_STORE,
        '--keystore', env.WINDOWS_SIGN_KEYSTORE,
        ...(env.WINDOWS_SIGN_ALIAS ? ['--alias', env.WINDOWS_SIGN_ALIAS] : []),
        ...(env.WINDOWS_SIGN_STOREPASS ? ['--storepass', env.WINDOWS_SIGN_STOREPASS] : []),
        ...(env.WINDOWS_SIGN_TSAURL ? ['--tsaurl', env.WINDOWS_SIGN_TSAURL] : []),
      ],
    };
  }

  const { AZURE_TRUSTED_SIGNING_ENDPOINT: endpoint, AZURE_TRUSTED_SIGNING_ACCOUNT: account, AZURE_TRUSTED_SIGNING_PROFILE: profile } = env;
  if (endpoint && account && profile) {
    return {
      label: `Azure Trusted Signing (${account}/${profile})`,
      args: [
        '--storetype', 'TRUSTEDSIGNING',
        '--keystore', endpoint,
        '--alias', `${account}/${profile}`,
        ...(env.AZURE_TRUSTED_SIGNING_TOKEN ? ['--storepass', 'env:AZURE_TRUSTED_SIGNING_TOKEN'] : []),
      ],
    };
  }

  if (env.WINDOWS_SIGN_PFX || env.WINDOWS_SIGN_PFX_BASE64) {
    if (!env.WINDOWS_SIGN_PFX_PASSWORD) {
      throw new Error('WINDOWS_SIGN_PFX_PASSWORD is required for PFX signing.');
    }
    let pfxPath = env.WINDOWS_SIGN_PFX;
    if (!pfxPath) {
      const signingDir = join(buildRoot, 'signing');
      mkdirSync(signingDir, { recursive: true });
      pfxPath = join(signingDir, 'codesign.pfx');
      writeFileSync(pfxPath, Buffer.from(env.WINDOWS_SIGN_PFX_BASE64, 'base64'), { mode: 0o600 });
    } else if (!existsSync(pfxPath)) {
      throw new Error(`PFX certificate not found at ${pfxPath}`);
    }
    return {
      label: 'PFX certificate (PKCS#12)',
      args: [
        '--storetype', 'PKCS12',
        '--keystore', pfxPath,
        '--storepass', 'env:WINDOWS_SIGN_PFX_PASSWORD',
        ...(env.WINDOWS_SIGN_ALIAS ? ['--alias', env.WINDOWS_SIGN_ALIAS] : []),
        '--tsaurl', env.WINDOWS_SIGN_TSAURL || TIMESTAMP_URL,
      ],
    };
  }

  return null;
}

async function ensureJsign() {
  if (existsSync(jsignJar)) return;
  console.log(`\n> Downloading jsign ${JSIGN_VERSION}`);
  const response = await fetch(JSIGN_URL);
  if (!response.ok) throw new Error(`Could not download jsign from ${JSIGN_URL} (HTTP ${response.status}).`);
  const jar = Buffer.from(await response.arrayBuffer());
  if (jar.length < 500_000) throw new Error('Downloaded jsign jar looks incomplete.');
  mkdirSync(toolsDir, { recursive: true });
  writeFileSync(jsignJar, jar);
}

function signFiles(signing, files) {
  run(`Sign with ${signing.label}`, java, [
    '-jar', jsignJar,
    ...signing.args,
    '--alg', 'SHA-256',
    ...files,
  ]);
}

function assertSignatureEmbedded(file) {
  const extracted = `${file}.sig`;
  rmSync(extracted, { force: true });
  const result = spawnSync(java, ['-jar', jsignJar, 'extract', file], { stdio: 'pipe', encoding: 'utf8' });
  const ok = result.status === 0 && existsSync(extracted) && statSync(extracted).size > 0;
  rmSync(extracted, { force: true });
  if (!ok) {
    const detail = `${result.stderr || ''}${result.stdout || ''}`.trim();
    throw new Error(`No readable Authenticode signature in ${file}${detail ? `: ${detail}` : ''}`);
  }
  console.log(`  Signature embedded: ${relative(repoRoot, file)}`);
}

function sha256(file) {
  return new Promise((resolveHash, rejectHash) => {
    const hash = createHash('sha256');
    createReadStream(file)
      .on('data', (chunk) => hash.update(chunk))
      .on('end', () => resolveHash(hash.digest('hex')))
      .on('error', rejectHash);
  });
}

function updateFooter(checksums, signed) {
  let source = readFileSync(footerFile, 'utf8');
  for (const [file, hash] of Object.entries(checksums)) {
    const href = `/downloads/${file}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hashPattern = new RegExp(`(href: '${href}'[^\\n]*?sha256: ')[0-9a-f]{64}(')`);
    if (!hashPattern.test(source)) throw new Error(`Footer.js has no checksum entry for ${file}`);
    source = source.replace(hashPattern, `$1${hash}$2`);
    if (WINDOWS_DOWNLOADS.includes(file)) {
      const signedPattern = new RegExp(`(href: '${href}'[^\\n]*?signed: )(true|false)`);
      if (!signedPattern.test(source)) throw new Error(`Footer.js has no signed flag for ${file}`);
      source = source.replace(signedPattern, `$1${signed}`);
    }
  }
  writeFileSync(footerFile, source);
  console.log('\nUpdated SHA-256 checksums and signed flag in src/components/Footer.js');
}

async function main() {
  rmSync(buildRoot, { recursive: true, force: true });
  mkdirSync(appStage, { recursive: true });

  const signing = resolveSigning();
  if (!signing && !allowUnsigned) {
    throw new Error(
      'No Windows code-signing credentials configured. Set Azure Trusted Signing or PFX variables (see native/windows/README.md), ' +
      'or pass --unsigned to create an unsigned build.',
    );
  }
  if (!signing) {
    console.warn('\nWARNING: building an UNSIGNED Windows release. SmartScreen will show "Unknown publisher" and Chrome may hold the download.');
  }

  requireTool('.NET SDK', dotnet, ['--version'], 'Install the .NET 8 SDK or set DOTNET.');
  requireTool('NSIS (makensis)', makensis, ['-VERSION'], 'Install NSIS 3.x or set MAKENSIS.');
  requireTool('msitools (wixl)', wixl, ['--version'], 'Install msitools or set WIXL.');
  if (signing) {
    requireTool('Java', java, ['-version'], 'Install Java 17+ or set JAVA / JAVA_HOME.');
    await ensureJsign();
  }

  run('Publish MedNexa for Windows (win-x64, single-file)', dotnet, [
    'publish', join(windowsDir, 'MedNexa.Windows', 'MedNexa.Windows.csproj'),
    '-c', 'Release', '-r', 'win-x64', '--self-contained', 'true', '--nologo', '-o', appStage,
  ]);

  const payload = join(appStage, 'MedNexa.exe');
  if (!existsSync(payload)) throw new Error('dotnet publish did not produce MedNexa.exe.');

  const icon = join(windowsDir, 'MedNexa.Windows', 'Assets', 'mednexa.ico');
  const nsi = join(windowsDir, 'installer', 'MedNexa.nsi');
  const wxs = join(windowsDir, 'installer', 'MedNexa.wxs');

  if (signing) signFiles(signing, [payload]);

  mkdirSync(nsisStage, { recursive: true });
  copyFileSync(payload, join(nsisStage, 'MedNexa.exe'));
  copyFileSync(icon, join(nsisStage, 'mednexa.ico'));
  copyFileSync(nsi, join(nsisStage, 'MedNexa.nsi'));
  run('Build NSIS installer', makensis, [
    '-DPAYLOAD=MedNexa.exe', '-DICON=mednexa.ico', '-DOUTFILE=MedNexa-Setup.exe', 'MedNexa.nsi',
  ], { cwd: nsisStage });

  mkdirSync(msiStage, { recursive: true });
  copyFileSync(payload, join(msiStage, 'MedNexa.exe'));
  copyFileSync(icon, join(msiStage, 'mednexa.ico'));
  copyFileSync(wxs, join(msiStage, 'MedNexa.wxs'));
  run('Build MSI package', wixl, ['-o', 'MedNexa.msi', 'MedNexa.wxs'], { cwd: msiStage });

  const setup = join(nsisStage, 'MedNexa-Setup.exe');
  const msi = join(msiStage, 'MedNexa.msi');
  for (const artifact of [setup, msi]) {
    if (!existsSync(artifact)) throw new Error(`Installer was not produced: ${artifact}`);
  }

  if (signing) {
    signFiles(signing, [setup, msi]);
    for (const artifact of [payload, setup, msi]) assertSignatureEmbedded(artifact);
    if (process.env.SIGNTOOL) {
      run('Verify signatures with signtool', process.env.SIGNTOOL, ['verify', '/pa', '/v', setup, msi]);
    }
  }

  const artifacts = [
    { file: 'MedNexa-Setup.exe', path: setup },
    { file: 'MedNexa.msi', path: msi },
  ];

  if (publishToSite) {
    mkdirSync(downloadsDir, { recursive: true });
    for (const { file, path } of artifacts) copyFileSync(path, join(downloadsDir, file));
    const checksums = {};
    for (const file of ALL_DOWNLOADS) checksums[file] = await sha256(join(downloadsDir, file));
    updateFooter(checksums, Boolean(signing));
    console.log('\nWindows release built and published:');
    for (const file of ALL_DOWNLOADS) {
      const status = WINDOWS_DOWNLOADS.includes(file) ? (signing ? 'signed' : 'UNSIGNED') : 'unchanged';
      console.log(`  ${file.padEnd(24)} sha256=${checksums[file]}  ${status}`);
    }
  } else {
    console.log('\nWindows release built (not published):');
    for (const { file, path } of artifacts) {
      console.log(`  ${relative(repoRoot, path)}  sha256=${await sha256(path)}  ${signing ? 'signed' : 'UNSIGNED'}`);
    }
  }
}

main().catch((error) => {
  console.error(`\nBuild failed: ${error.message}`);
  process.exit(1);
});
