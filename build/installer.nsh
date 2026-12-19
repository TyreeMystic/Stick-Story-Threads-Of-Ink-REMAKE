!include nsDialogs.nsh
!include LogicLib.nsh
!include "${__FILEDIR__}\installer_versions.nsh"

!ifndef BUILD_UNINSTALLER
Var StickStoryVersionDialog
Var StickStoryCurrentRadio
Var StickStoryPreviousRadio
Var StickStoryVersionChoice
!endif

!macro customInit
  StrCpy $StickStoryVersionChoice "current"
!macroend

!macro customPageAfterChangeDir
  Page custom StickStoryVersionPageCreate StickStoryVersionPageLeave
!macroend

!ifndef BUILD_UNINSTALLER
Function StickStoryVersionPageCreate
  nsDialogs::Create 1018
  Pop $StickStoryVersionDialog
  ${If} $StickStoryVersionDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 28u "Choose which game version to start with. You can change this later in Settings."
  Pop $0

  ${NSD_CreateRadioButton} 0 38u 100% 18u "${STICK_CURRENT_LABEL}"
  Pop $StickStoryCurrentRadio
  ${NSD_Check} $StickStoryCurrentRadio

  ${NSD_CreateRadioButton} 0 64u 100% 30u "${STICK_PREVIOUS_LABEL}"
  Pop $StickStoryPreviousRadio

  nsDialogs::Show
FunctionEnd

Function StickStoryVersionPageLeave
  ${NSD_GetState} $StickStoryPreviousRadio $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $StickStoryVersionChoice "previous"
  ${Else}
    StrCpy $StickStoryVersionChoice "current"
  ${EndIf}
FunctionEnd
!endif

!macro customInstall
  ${ifNot} ${isUpdated}
    ${If} $StickStoryVersionChoice == "previous"
      FileOpen $0 "$INSTDIR\setup-rollback-request.txt" w
      FileWrite $0 "previous"
      FileClose $0
    ${Else}
      Delete "$INSTDIR\setup-rollback-request.txt"
    ${EndIf}
  ${endIf}
!macroend

