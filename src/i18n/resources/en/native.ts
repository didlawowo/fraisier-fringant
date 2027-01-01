/** Strings of the windows the main process opens itself: questions, file dialogs, updates. */
export const enNative = {
  unsaved: {
    save: "Save…",
    discard: "Don't Save",
    cancel: "Cancel",
    message: "Do you want to save the changes to “{{name}}”?",
    detail:
      "OpenSpindle starts with a new project next time, so changes you don't save are lost.",
  },
  quitPower: {
    quit: "Quit",
    cancel: "Stay",
    message: "The machine's plug is being switched.",
    detail:
      "OpenSpindle quits once this ends, which can take two minutes during a restart, and you will not see whether the machine was turned on again. If it was not, the next launch says so.",
  },
  quit: {
    quit: "Quit",
    cancel: "Cancel",
    message: "A job is running on the machine.",
    detail:
      "Quitting disconnects OpenSpindle, but the machine keeps running the program. Use Stop first to end it.",
  },
  files: {
    open: "Open: {{kind}}",
    save: "Save: {{kind}}",
    choosePcb2gcode: "Choose pcb2gcode",
    unsupported: "OpenSpindle opens NC programs and STEP-NC projects.",
    kinds: {
      project: "STEP-NC project",
      program: "NC program",
      toolLibrary: "Tool library",
      recovery: "Recovery copy",
      trace: "Protocol trace",
      log: "Log",
      pcb: "PCB file",
    },
  },
  errors: {
    start: "OpenSpindle failed to start",
    log: "The log was not exported",
    unexpected: "OpenSpindle ran into an error",
    unexpectedDetail: "{{name}}: {{message}}\n\nError ID: {{id}}",
    crashing: "OpenSpindle keeps crashing",
    crashingDetail:
      "The window's page crashed repeatedly and was not reloaded again. Restart OpenSpindle to try again.",
    trace: "The protocol trace was not exported",
    licenses: "The open-source licenses could not be read",
    licensesDetail: "OpenSpindle's log has the details.",
  },
  updates: {
    disabled: "This copy of OpenSpindle does not update itself.",
    disabledPackaged:
      "It was built without a release repository to check. Copies installed from OpenSpindle's releases update themselves.",
    disabledDev:
      "Development runs do not check for updates. Copies installed from OpenSpindle's releases update themselves.",
    downloading: "OpenSpindle {{version}} is downloading.",
    downloadingDetail:
      "You can keep working: OpenSpindle offers to restart once it has downloaded, and installs it when you quit.",
    current: "OpenSpindle is up to date.",
    currentDetail: "Version {{version}} is the latest.",
    failed: "OpenSpindle could not check for updates.",
    ready: "OpenSpindle {{version}} is ready to install.",
    readyDetail:
      "Restart now to install it, or it installs the next time you quit OpenSpindle.",
    restart: "Restart Now",
    later: "Later",
    notes: "Release Notes",
    switchingPower: "The machine's plug is being switched.",
    switchingPowerDetail:
      "The update was not installed. Once the command has ended, choose “Restart to Install Update…” again.",
    notifyTitle: "OpenSpindle {{version}} is ready",
    notifyBody:
      "It installs when you quit. Click to see what's new, or to restart now.",
  },
  supervision: {
    alert: "Supervision alert: {{job}}",
    look: "Look at the machine. OpenSpindle did not stop it.",
  },
}
