Unicode true
SetCompressor /SOLID zlib

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"

!define APP_NAME "MedNexa"
!define APP_VERSION "1.0.0"
!define COMPANY_NAME "MEDNEXA Health Technologies"
!define APP_URL "https://mednexa-client.vercel.app/"
!define EXE_NAME "MedNexa.exe"
!define UNINSTALLER_NAME "Uninstall MedNexa.exe"
!define APP_KEY "Software\MedNexa"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\MedNexa"

!ifndef PAYLOAD
  !define PAYLOAD "MedNexa.exe"
!endif
!ifndef ICON
  !define ICON "mednexa.ico"
!endif
!ifndef OUTFILE
  !define OUTFILE "MedNexa-Setup.exe"
!endif

Name "${APP_NAME} ${APP_VERSION}"
Caption "Installing ${APP_NAME} ${APP_VERSION}"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\${APP_NAME}"
InstallDirRegKey HKCU "${APP_KEY}" "InstallDir"
RequestExecutionLevel user

VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "CompanyName" "${COMPANY_NAME}"
VIAddVersionKey "FileDescription" "${APP_NAME} Installer"
VIAddVersionKey "FileVersion" "${APP_VERSION}.0"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "OriginalFilename" "MedNexa-Setup.exe"
VIAddVersionKey "LegalCopyright" "© ${COMPANY_NAME}"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Install ${APP_NAME} for Windows"
!define MUI_WELCOMEPAGE_TEXT "This wizard will install ${APP_NAME} on your computer.\r\n\r\nInstallation is per user, so administrator access is not required. Setup will add Desktop and Start Menu shortcuts and an uninstaller. Click Next to continue."
!define MUI_FINISHPAGE_TITLE "${APP_NAME} is installed"
!define MUI_FINISHPAGE_TEXT "${APP_NAME} ${APP_VERSION} has been installed on your computer.\r\n\r\nClick Finish to close Setup."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE_NAME}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch ${APP_NAME}"
!define MUI_FINISHPAGE_LINK "Visit the MedNexa website"
!define MUI_FINISHPAGE_LINK_LOCATION "${APP_URL}"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "${APP_NAME} requires 64-bit Windows 10 or 11."
    Abort
  ${EndIf}
FunctionEnd

Section "MedNexa" SecMain
  SectionIn RO
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "${PAYLOAD}"
  WriteUninstaller "$INSTDIR\${UNINSTALLER_NAME}"

  WriteRegStr HKCU "${APP_KEY}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${APP_KEY}" "Version" "${APP_VERSION}"

  CreateDirectory "$SMPROGRAMS\MedNexa"
  CreateShortcut "$SMPROGRAMS\MedNexa\MedNexa.lnk" "$INSTDIR\${EXE_NAME}" "" "$INSTDIR\${EXE_NAME}" 0 SW_SHOWNORMAL "" "MedNexa"
  CreateShortcut "$DESKTOP\MedNexa.lnk" "$INSTDIR\${EXE_NAME}" "" "$INSTDIR\${EXE_NAME}" 0 SW_SHOWNORMAL "" "MedNexa"
  CreateShortcut "$SMPROGRAMS\MedNexa\Uninstall MedNexa.lnk" "$INSTDIR\${UNINSTALLER_NAME}" "" "$INSTDIR\${UNINSTALLER_NAME}" 0

  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${COMPANY_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\${EXE_NAME}"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "URLInfoAbout" "${APP_URL}"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" "$\"$INSTDIR\${UNINSTALLER_NAME}$\""
  WriteRegStr HKCU "${UNINST_KEY}" "QuietUninstallString" "$\"$INSTDIR\${UNINSTALLER_NAME}$\" /S"
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" 74000
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$DESKTOP\MedNexa.lnk"
  Delete "$SMPROGRAMS\MedNexa\MedNexa.lnk"
  Delete "$SMPROGRAMS\MedNexa\Uninstall MedNexa.lnk"
  RMDir "$SMPROGRAMS\MedNexa"
  Delete "$INSTDIR\${EXE_NAME}"
  Delete "$INSTDIR\${UNINSTALLER_NAME}"
  RMDir "$INSTDIR"
  RMDir /r "$LOCALAPPDATA\MedNexa"
  DeleteRegKey HKCU "${APP_KEY}"
  DeleteRegKey HKCU "${UNINST_KEY}"
SectionEnd
