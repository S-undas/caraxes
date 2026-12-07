!define CLI_SOURCE "${__FILEDIR__}\..\target\release\caraxes.exe"
!define CLI_INSTALLED "$LOCALAPPDATA\Programs\Caraxes CLI\caraxes.exe"

!macro NSIS_HOOK_POSTINSTALL
  File "/oname=$INSTDIR\caraxes-cli.exe" "${CLI_SOURCE}"

  ; An existing command is updated without asking, so it keeps matching the app
  ${IfNot} ${FileExists} "${CLI_INSTALLED}"
    ${If} $PassiveMode = 1
    ${OrIf} $UpdateMode = 1
      Goto cli_done
    ${EndIf}
    MessageBox MB_YESNO|MB_ICONQUESTION "Also set up the 'caraxes' command for terminals?$\n$\nThis is the optional command-line tool for passwords." /SD IDNO IDNO cli_done
  ${EndIf}

  nsExec::ExecToLog '"$INSTDIR\caraxes-cli.exe" install'
  Pop $0
  ${If} $0 != 0
    MessageBox MB_OK|MB_ICONEXCLAMATION "The 'caraxes' command could not be set up. Close any open caraxes sessions and run the installer again." /SD IDOK
  ${EndIf}
  cli_done:
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ${If} $UpdateMode <> 1
  ${AndIf} $PassiveMode <> 1
  ${AndIf} ${FileExists} "${CLI_INSTALLED}"
    MessageBox MB_YESNO|MB_ICONQUESTION "Also remove the 'caraxes' command?$\n$\nSaved passwords are not deleted." /SD IDNO IDNO cli_keep
    nsExec::ExecToLog '"$INSTDIR\caraxes-cli.exe" uninstall'
    Pop $0
    ${If} $0 != 0
      MessageBox MB_OK|MB_ICONEXCLAMATION "The 'caraxes' command could not be fully removed. Close any open caraxes sessions and delete $LOCALAPPDATA\Programs\Caraxes CLI." /SD IDOK
    ${EndIf}
    cli_keep:
  ${EndIf}
  Delete "$INSTDIR\caraxes-cli.exe"
!macroend
