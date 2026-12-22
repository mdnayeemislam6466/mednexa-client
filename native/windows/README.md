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

### Option A: Azure Artifact Signing (formerly Trusted Signing)

A Microsoft-managed cloud signing service: no hardware token, no PFX. You
create three Azure resources (account, identity validation, certificate
profile) and one Entra app registration, then the build signs through the
service.

#### Eligibility

Public Trust certificates are issued only to entities validated in these
locations:

- **Organizations:** United States, Canada, European Union, United Kingdom,
  Australia, New Zealand, Japan, South Korea, Singapore, Switzerland, Norway,
  Israel. The organization's legal address must be in one of these countries.
- **Individual developers:** United States or Canada only, and the Azure
  billing account must be an Individual account whose legal name and sold-to
  address match the government ID.
- **Private Trust profiles** have no geographic restriction, but they are only
  trusted inside your own Entra tenant, so they do not remove SmartScreen or
  browser warnings for public downloads. Use Option C instead if the entity is
  outside the Public Trust list.

#### Pricing

- **Basic**: $9.99/month, 5,000 signatures included.
- **Premium**: $99.99/month, 100,000 signatures included.
- $0.005 per additional signature; not prorated. A paid Azure subscription is
  required. Identity validation itself is free. One release build uses 3
  signatures (exe, setup, MSI), so Basic is sufficient.

#### Step 1: Register the resource provider

Portal: **Subscriptions** > your subscription > **Settings** > **Resource
providers** > `Microsoft.CodeSigning` > **Register**. Or:

```bash
az provider register --namespace Microsoft.CodeSigning
az provider show --namespace Microsoft.CodeSigning   # wait for Registered
```

#### Step 2: Create the signing account

Portal: search for **Artifact Signing Accounts** > **Create**.

- **Account name**: globally unique, 3–24 alphanumeric characters, starts with
  a letter (for example `mednexa-signing`).
- **Region**: must be one of the supported regions. For Bangladesh, **West
  Europe** or **Poland Central** are closest. Record the endpoint host for the
  region you pick — it must match the account region or signing fails with 403:

  | Region | Endpoint host |
  | --- | --- |
  | West Europe | `weu.codesigning.azure.net` |
  | North Europe | `neu.codesigning.azure.net` |
  | Poland Central | `plc.codesigning.azure.net` |
  | Switzerland North | `swn.codesigning.azure.net` |
  | East US | `eus.codesigning.azure.net` |
  | West US 3 | `wus3.codesigning.azure.net` |

  Other regions: `brs`, `cus`, `jpe`, `krc`, `ncus`, `scus`, `wcus`, `wus`,
  `wus2` on `codesigning.azure.net`. The full list is in the Azure Artifact
  Signing quickstart.
- **Pricing**: Basic.

#### Step 3: Assign the Identity Verifier role to yourself

On the signing account: **Access Control (IAM)** > **Add role assignment** >
**Artifact Signing Identity Verifier** (older docs call it "Trusted Signing
Identity Verifier") > assign to your own user. Without this role the **New
identity** button stays greyed out.

#### Step 4: Create the identity validation

The signing account > **Identity validations** > **Organization** > **New
identity** > **Public** (or **Individual** for individual developers).
Identity validation can only be done in the Azure portal, not with the CLI.

Organization form:

| Field | What to enter |
| --- | --- |
| Organization name | The exact legal entity name that should appear on the certificate (`MEDNEXA Health Technologies`). |
| Website url | The company's public website. |
| Primary email | A real person's mailbox on the company domain (not a shared mailbox or distribution list). Verification links expire in 7 days. |
| Secondary email | A different address on the same domain that can receive external email. |
| Business identifier | Trade license / company registration number. |
| Address | The legal business address. |
| First / last name | The representative who will pass individual identity verification; must match their government ID exactly. |

After submitting, the representative receives an email link to verify their
government ID with AU10TIX on a phone and add the verified credential to
Microsoft Authenticator. Azure may later request documents (business
registration, domain invoice, etc., issued in the last 12 months) with up to
three upload attempts. Processing takes **1–30 business days**. Data entered
here cannot be edited after submission — a mistake means a new identity
validation request — so check the legal name, address and domain emails
before creating it.

#### Step 5: Create the certificate profile

Signing account > **Certificate profiles** > **Create** > **Public Trust**.

- **Name**: 5–100 characters, begins with a letter (for example
  `mednexa-public-trust`).
- **Verified CN and O**: select the completed identity validation.
- Optionally include the street address and/or postal code in the subject.
- **Program type**: leave as None.

The certificate subject will show the validated legal name as the
organization.

#### Step 6: Create the app registration and grant signing rights

1. **Microsoft Entra ID** > **App registrations** > **New registration**
   (single tenant, no redirect URI). Copy the **Directory (tenant) ID** and
   **Application (client) ID** from the overview.
2. **Certificates & secrets** > **New client secret**. Copy the secret value
   once; it is not shown again.
3. On the signing account (or scoped to just the certificate profile for least
   privilege): **Access Control (IAM)** > **Add role assignment** >
   **Artifact Signing Certificate Profile Signer** > **User, group, or service
   principal** > search for and select the app registration. Service
   principals do not appear in the default member list, so search by name.

   CLI equivalent:

   ```bash
   az role assignment create --assignee <client id> \
     --role "Artifact Signing Certificate Profile Signer" \
     --scope "/subscriptions/<sub id>/resourceGroups/<rg>/providers/Microsoft.CodeSigning/codeSigningAccounts/<account>/certificateProfiles/<profile>"
   ```

#### Step 7: Configure and run

Put these in `native/windows/.env.signing` (gitignored); never commit them or
add them to Vercel:

```bash
AZURE_TRUSTED_SIGNING_ENDPOINT=weu.codesigning.azure.net   # host only, no https://
AZURE_TRUSTED_SIGNING_ACCOUNT=<signing account name>
AZURE_TRUSTED_SIGNING_PROFILE=<Public Trust certificate profile>
AZURE_TENANT_ID=<tenant id>
AZURE_CLIENT_ID=<app registration client id>
AZURE_CLIENT_SECRET=<client secret>
```

The script passes these to jsign's `TRUSTEDSIGNING` store (`--keystore` is the
endpoint, `--alias` is `account/profile`); jsign authenticates with the three
`AZURE_*` variables through Azure's DefaultAzureCredential, so no `az login` is
needed. For CI, instead set `AZURE_TRUSTED_SIGNING_TOKEN` to the token from:

```bash
az account get-access-token --resource https://codesigning.azure.net --query accessToken -o tsv
```

Jsign uses the Artifact Signing API directly and timestamps automatically
(Azure certificates are valid for 3 days, so timestamps are mandatory). Java
17+ must be on the build machine; jsign 7.7 is downloaded to
`native/windows/.cache/` on first use.

Then `node native/windows/build.mjs` and see section 4 to verify.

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
  certificate starts with no reputation, so "Windows protected your PC" can
  still appear until installers build download history. Only EV certificates
  are known to build reputation quickly; Artifact Signing certificates are
  standard public-trust (OV-style) certificates and do not remove that
  warm-up period.
- Always verify timestamping worked (`signtool verify /pa /v` prints the
  timestamp) so signatures outlive the short-lived signing certificate.
