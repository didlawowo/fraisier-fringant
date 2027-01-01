import type { UiResources } from "../en"

export const frSettings: UiResources["settings"] = {
  title: "Réglages",
  sections: {
    general: "Général",
    power: "Alimentation",
    supervision: "Surveillance",
    pcb: "PCB",
    privacy: "Confidentialité",
  },
  couldNotSave: "Ce réglage n’a pas pu être enregistré : {{message}}",
  language: {
    label: "Langue",
    hint: "La langue de l’interface de l’application. Système suit la langue de votre ordinateur. Les menus que macOS dessine lui-même, comme Couper et Copier du menu Édition, suivent la langue de votre ordinateur.",
    optionSystem: "Système",
    optionEnglish: "Anglais",
    optionFrench: "Français",
  },
  appearance: {
    label: "Mode d’affichage",
    hint: "Système suit l’apparence claire ou sombre de votre Mac.",
    optionSystem: "Système",
    optionLight: "Clair",
    optionDark: "Sombre",
  },
  displayFont: { label: "Police d’affichage", hint: "La police du texte." },
  monoFont: {
    label: "Police mono",
    hint: "La police du G-code et des chiffres des valeurs affichées.",
  },
  simulator: {
    label: "Machine Z1 simulée",
    hint: "Un Makera Z1 simulé qu’OpenSpindle fait tourner sur {{host}}:{{port}}, pour essayer des travaux sans machine. On s’y connecte comme à une machine.",
    notRunning: "Le simulateur ne tourne pas. {{error}}",
  },
  privacy: {
    debugLevel: "Niveau de journal",
    debugLevelHint:
      "Ce que le journal enregistre (Aide › Exporter le journal…). Débogage enregistre le plus, pour remonter à un problème.",
    levelError: "Erreur",
    levelWarning: "Avertissement",
    levelInfo: "Info",
    levelDebug: "Débogage",
    autoReports: "Envoyer les rapports d’erreur automatiquement",
    autoReportsHint:
      "Les erreurs partent vers les développeurs d’OpenSpindle au moment où elles surviennent, avec la version de l’application, votre système et ce qui les a déclenchées, jamais vos projets. Sinon vous choisissez dans la boîte de dialogue d’erreur.",
  },
  power: {
    intro:
      "La prise connectée sur laquelle la machine est branchée, par Home Assistant. Le menu de la machine permet alors de l’allumer, de l’éteindre et de la redémarrer quand elle ne répond plus.",
    address: "Adresse de Home Assistant",
    addressPlaceholder: "http://homeassistant.local:8123",
    addressInvalid:
      "Saisissez une adresse comme http://homeassistant.local:8123.",
    token: "Jeton d’accès",
    tokenHint:
      "Un jeton d’accès longue durée, créé dans Home Assistant en bas de la page Sécurité de votre profil. Il est chiffré sur cet ordinateur et n’est envoyé qu’à ce serveur.",
    tokenKept: "Conservé sur cet ordinateur",
    tokenInvalid: "Collez le jeton en entier, sans espace.",
    giveUp: {
      title: "Abandonner l’avertissement ?",
      body: "Le dernier redémarrage a peut-être laissé la machine éteinte. OpenSpindle ne le signalera plus et ne pourra plus rallumer cette prise. En cas de doute, annulez et rallumez d’abord la machine.",
      cancel: "Annuler",
      remove: "Retirer la prise",
      replace: "Remplacer la prise",
    },
    tokenMissing:
      "Le jeton n’est plus sur cet ordinateur, ou est illisible : collez-le à nouveau.",
    tokenSession:
      "Cet ordinateur ne peut pas chiffrer le jeton : il est oublié quand OpenSpindle se ferme.",
    test: "Tester et lire les prises",
    testing: "Lecture…",
    found_one: "{{count}} interrupteur trouvé. Rien n’a été allumé ni éteint.",
    found_other:
      "{{count}} interrupteurs trouvés. Rien n’a été allumé ni éteint.",
    outlet: "Prise de la machine",
    chooseOutlet: "Choisissez la prise",
    outletHint:
      "Choisissez la prise qui alimente la machine, et rien d’autre : OpenSpindle l’allume et l’éteint.",
    save: "Enregistrer",
    saving: "Enregistrement…",
    saved:
      "Enregistré. La prise est dans le menu de la machine, en haut à droite.",
    remove: "Retirer",
  },
  supervision: {
    intro:
      "Un serveur à vous, qui surveille la machine pendant un travail. OpenSpindle lui envoie les images de la caméra et l’état du travail, et affiche ses alertes. Il n’arrête jamais la machine.",
    address: "Adresse d’envoi",
    addressPlaceholder: "http://surveillance.local/rapport",
    addressInvalid:
      "Saisissez une adresse complète, comme http://surveillance.local/rapport.",
    token: "Jeton d’accès",
    tokenHint:
      "Créé sur le serveur. Il est chiffré sur cet ordinateur et n’est envoyé qu’à ce serveur.",
    saved: "Enregistré. Le prochain travail est surveillé, ou celui en cours.",
  },
  pcb: {
    executable: "Exécutable pcb2gcode",
    automaticDetection: "Détection automatique",
    checking: "Vérification de pcb2gcode…",
    choose: "Choisir l’exécutable",
    checkingShort: "Vérification…",
    checkAgain: "Revérifier",
    useAutomatic: "Utiliser la détection automatique",
  },
}
