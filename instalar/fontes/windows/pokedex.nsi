; Gera instalar/Pokedex-Instalar.exe com:  makensis pokedex.nsi
Unicode true
!include "MUI2.nsh"
!define URL "https://paulinrik.github.io/Pokedex/"
!define CHAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\PokedexChecklist"

Name "Pokédex"
OutFile "..\..\Pokedex-Instalar.exe"
InstallDir "$LOCALAPPDATA\PokedexChecklist"
RequestExecutionLevel user
!define MUI_ICON "pokedex.ico"
!define MUI_UNICON "pokedex.ico"

!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "English"

Var Edge

Section
  SetOutPath "$INSTDIR"
  File "pokedex.ico"
  StrCpy $Edge "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$Edge" atalhos
  StrCpy $Edge "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$Edge" atalhos
    ; Sem Edge: o atalho abre no navegador padrão
    CreateShortcut "$DESKTOP\Pokédex.lnk" "${URL}" "" "$INSTDIR\pokedex.ico"
    CreateShortcut "$SMPROGRAMS\Pokédex.lnk" "${URL}" "" "$INSTDIR\pokedex.ico"
    Goto registro
  atalhos:
    CreateShortcut "$DESKTOP\Pokédex.lnk" "$Edge" "--app=${URL}" "$INSTDIR\pokedex.ico"
    CreateShortcut "$SMPROGRAMS\Pokédex.lnk" "$Edge" "--app=${URL}" "$INSTDIR\pokedex.ico"
  registro:
  WriteUninstaller "$INSTDIR\desinstalar.exe"
  WriteRegStr HKCU "${CHAVE}" "DisplayName" "Pokédex"
  WriteRegStr HKCU "${CHAVE}" "DisplayIcon" "$INSTDIR\pokedex.ico"
  WriteRegStr HKCU "${CHAVE}" "UninstallString" '"$INSTDIR\desinstalar.exe"'
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Pokédex.lnk"
  Delete "$SMPROGRAMS\Pokédex.lnk"
  Delete "$INSTDIR\pokedex.ico"
  Delete "$INSTDIR\desinstalar.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${CHAVE}"
SectionEnd
