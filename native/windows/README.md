# MedNexa for Windows: build and code signing

`build.mjs` builds the Windows app, NSIS installer and MSI, Authenticode-signs
the executable and both installers, copies them to `public/downloads`, and
updates the SHA-256 checksums and signing state in `src/components/Footer.js`.

```bash
node native/windows/build.mjs
```

Requirements: .NET 8 SDK, NSIS 3.x (`makensis`), msitools (`wixl`), and Java
17+ when signing (the script downloads jsign 7.7 to `native/windows/.cache/` on
first use). Without signing credentials the script stops; pass `--unsigned` to
build an unsigned release on purpose. `--no-publish` keeps everything in
`native/windows/.build` without touching `public/downloads` or `Footer.js`.

Tool locations can be overridden with `DOTNET`, `MAKENSIS`, `WIXL`, `JAVA`,
`JAVA_HOME`, `JSIGN_JAR`, and `NSISDIR`. On Windows, set `SIGNTOOL=signtool.exe`
to also run `signtool verify /pa /v` on the signed installers.

## 1. Get a code-signing certificate

SmartScreen and Chrome show "Unknown publisher" / held downloads because the
installers have no Authenticode signature. Any of these fixes that:

- **Azure Artifact Signing (formerly Trusted Signing)**: subscription service
  from Microsoft; cheapest option and no hardware token. The signing account
  must be in a supported country/region, and the certificate profile must be
  **Public Trust**. Microsoft publishes current eligibility and pricing on the
  Azure Artifact Signing page.
- **Cloud code signing from a CA** (SSL.com eSigner, Certum SimplySign,
  DigiCert KeyLocker, etc.): works for individuals and companies worldwide;
  signing happens in the CA's HSM via the CA's app or API.
- **Certificate on a hardware token or an existing PFX/P12**: supported if the
  CA lets you export a PFX, or if you already hold a `.pfx`.

Since June 2023 CAs must keep code-signing private keys in FIPS hardware or a
cloud HSM, so new certificates usually do not come as a PFX.

## 2. Configure the build

Export variables in the shell or CI secret store, or create a gitignored
`native/windows/.env.signing` file (loaded automatically). Never commit
certificates or passwords.

### Option A: Azure Artifact Signing / Trusted Signing

```bash
AZURE_TRUSTED_SIGNING_ENDPOINT=weu.codesigning.azure.net
AZURE_TRUSTED_SIGNING_ACCOUNT=<signing account name>
AZURE_TRUSTED_SIGNING_PROFILE=<Public Trust certificate profile>
AZURE_TENANT_ID=<tenant id>
AZURE_CLIENT_ID=<app registration client id>
AZURE_CLIENT_SECRET=<client secret>
```

The app registration needs the **Trusted Signing Certificate Profile Signer**
role on the signing account. Alternatively set
`AZURE_TRUSTED_SIGNING_TOKEN` to the token from:

```bash
az account get-access-token --resource https://codesigning.azure.net --query accessToken -o tsv
```

Jsign uses the Trusted Signing API directly and timestamps automatically.

### Option B: PFX certificate

```bash
WINDOWS_SIGN_PFX=/secure/path/mednexa-codesign.pfx   # or WINDOWS_SIGN_PFX_BASE64=<base64 of the pfx>
WINDOWS_SIGN_PFX_PASSWORD=<password>
# optional: WINDOWS_SIGN_ALIAS=<alias>, WINDOWS_SIGN_TSAURL=http://timestamp.digicert.com
```

### Option C: Any other jsign keystore

```bash
WINDOWS_SIGN_STORE=ESIGNER            # CERTUMCLOUD, DIGICERTONE, AZUREKEYVAULT, YUBIKEY, ...
WINDOWS_SIGN_KEYSTORE=<keystore or cloud name>
WINDOWS_SIGN_ALIAS=<alias>
WINDOWS_SIGN_STOREPASS=env:YOUR_SECRET_VAR   # or file:/path/to/secret
# optional: WINDOWS_SIGN_TSAURL=<RFC 3161 URL>
```

Keystore, alias and storepass formats for each cloud service are documented at
<https://ebourg.github.io/jsign/>.

## 3. Build, sign and publish

```bash
node native/windows/build.mjs
```

Order of operations:

1. `dotnet publish` the WinForms app as a win-x64 single-file `MedNexa.exe`.
2. Sign `MedNexa.exe`, so both installers carry a signed executable.
3. Compile `MedNexa-Setup.exe` with NSIS and `MedNexa.msi` with wixl.
4. Sign `MedNexa-Setup.exe` and `MedNexa.msi`.
5. Smoke-check that each signature is embedded (`jsign extract`).
6. Copy the installers to `public/downloads`, recalculate SHA-256 for all three
   downloads, and rewrite the checksums plus `signed: true` in `Footer.js`.

Commit and deploy after the build. The footer's download help switches to the
"signed by MEDNEXA Health Technologies" wording as soon as both Windows entries
are marked signed.

## 4. Verify

On Windows:

```powershell
signtool verify /pa /v public\downloads\MedNexa-Setup.exe
signtool verify /pa /v public\downloads\MedNexa.msi
```

Or right-click the file, open **Properties > Digital Signatures**: the signer
should read **MEDNEXA Health Technologies**.

## Reputation notes

- A valid signature removes "Unknown publisher" and the Chrome "insecure
  download" block as soon as Windows trusts the chain.
- SmartScreen reputation is tied to the certificate and download volume. A new
  OV certificate can still show "Windows protected your PC" for a while; EV
  certificates and Microsoft Trusted Signing start with a clean reputation.
- Always verify timestamping worked (`signtool verify /pa /v` prints the
  timestamp) so signatures outlive the short-lived signing certificate.
