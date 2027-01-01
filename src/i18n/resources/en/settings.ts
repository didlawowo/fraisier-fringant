export const enSettings = {
  title: "Settings",
  sections: {
    general: "General",
    power: "Power",
    supervision: "Supervision",
    pcb: "PCB",
    privacy: "Privacy",
  },
  couldNotSave: "This setting could not be saved: {{message}}",
  language: {
    label: "Language",
    hint: "The language of the app's interface. System follows your computer's language. Menus macOS draws itself, like Edit's Cut and Copy, follow your computer's language.",
    optionSystem: "System",
    optionEnglish: "English",
    optionFrench: "Français",
  },
  appearance: {
    label: "Color mode",
    hint: "System follows your Mac’s light or dark appearance.",
    optionSystem: "System",
    optionLight: "Light",
    optionDark: "Dark",
  },
  displayFont: { label: "Display font", hint: "The font for text." },
  monoFont: {
    label: "Mono font",
    hint: "The font for G-code, and for the digits of numbers shown as values.",
  },
  simulator: {
    label: "Z1 Simulator device",
    hint: "A simulated Makera Z1 that OpenSpindle runs at {{host}}:{{port}}, to try jobs without a machine. Connect to it as to a machine.",
    notRunning: "The simulator is not running. {{error}}",
  },
  privacy: {
    debugLevel: "Debug level",
    debugLevelHint:
      "How much the log records (Help › Export Log). Debug records the most, to track down a problem.",
    levelError: "Error",
    levelWarning: "Warning",
    levelInfo: "Info",
    levelDebug: "Debug",
    autoReports: "Send error reports automatically",
    autoReportsHint:
      "Errors go to the OpenSpindle developers as they happen, with the app version, your system and what led up to them, never your projects. Otherwise you choose in the error dialog.",
  },
  power: {
    intro:
      "The smart plug the machine is plugged into, through Home Assistant. The machine menu then turns the machine on and off, and restarts it when it no longer answers.",
    address: "Home Assistant address",
    addressPlaceholder: "http://homeassistant.local:8123",
    addressInvalid: "Enter an address such as http://homeassistant.local:8123.",
    token: "Access token",
    tokenHint:
      "A long-lived access token, created in Home Assistant at the bottom of your profile's Security page. It is encrypted on this computer and sent to this server only.",
    tokenKept: "Kept on this computer",
    tokenInvalid: "Paste the whole token, without spaces.",
    giveUp: {
      title: "Give up the warning?",
      body: "The last restart may have left the machine off. OpenSpindle will no longer say so, and will no longer turn this plug on. If in doubt, cancel and turn the machine on first.",
      cancel: "Cancel",
      remove: "Remove the plug",
      replace: "Replace the plug",
    },
    tokenMissing:
      "The token is not on this computer any more, or cannot be read: paste it again.",
    tokenSession:
      "This computer cannot encrypt the token: it is forgotten when OpenSpindle quits.",
    test: "Test and read the plugs",
    testing: "Reading…",
    found_one: "{{count}} switch found. Nothing was turned on or off.",
    found_other: "{{count}} switches found. Nothing was turned on or off.",
    outlet: "Machine's plug",
    chooseOutlet: "Choose the plug",
    outletHint:
      "Choose the plug that powers the machine, and nothing else: OpenSpindle turns it on and off.",
    save: "Save",
    saving: "Saving…",
    saved: "Saved. The plug is in the machine menu, at the top right.",
    remove: "Remove",
  },
  supervision: {
    intro:
      "A server of yours that watches the machine while a job runs. OpenSpindle sends it the camera's images and the state of the job, and shows its alerts. It never stops the machine.",
    address: "Address for the reports",
    addressPlaceholder: "http://supervision.local/report",
    addressInvalid:
      "Enter a full address, such as http://supervision.local/report.",
    token: "Access token",
    tokenHint:
      "Created on the server. It is encrypted on this computer and sent only to this server.",
    saved: "Saved. The job under way, or the next one, will be watched.",
  },
  pcb: {
    executable: "pcb2gcode executable",
    automaticDetection: "Automatic detection",
    checking: "Checking pcb2gcode…",
    choose: "Choose executable",
    checkingShort: "Checking…",
    checkAgain: "Check again",
    useAutomatic: "Use automatic detection",
  },
}
