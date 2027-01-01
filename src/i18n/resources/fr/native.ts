import type { UiResources } from "../en"

export const frNative: UiResources["native"] = {
  unsaved: {
    save: "Enregistrer…",
    discard: "Ne pas enregistrer",
    cancel: "Annuler",
    message: "Enregistrer les modifications de « {{name}} » ?",
    detail:
      "OpenSpindle démarre sur un nouveau projet la prochaine fois : les modifications non enregistrées seront perdues.",
  },
  quitPower: {
    quit: "Quitter",
    cancel: "Rester",
    message: "La prise de la machine est en cours de commande.",
    detail:
      "OpenSpindle se fermera une fois la commande terminée, ce qui peut prendre deux minutes pendant un redémarrage, et vous ne verrez pas si la machine a été rallumée. Si elle ne l’a pas été, le prochain lancement le signalera.",
  },
  quit: {
    quit: "Quitter",
    cancel: "Annuler",
    message: "Un travail est en cours sur la machine.",
    detail:
      "Quitter déconnecte OpenSpindle, mais la machine continue d’exécuter le programme. Utilisez d’abord Arrêter pour y mettre fin.",
  },
  files: {
    open: "Ouvrir : {{kind}}",
    save: "Enregistrer : {{kind}}",
    choosePcb2gcode: "Choisir pcb2gcode",
    unsupported: "OpenSpindle ouvre les programmes NC et les projets STEP-NC.",
    kinds: {
      project: "Projet STEP-NC",
      program: "Programme NC",
      toolLibrary: "Bibliothèque d’outils",
      recovery: "Copie de récupération",
      trace: "Trace du protocole",
      log: "Journal",
      pcb: "Fichier PCB",
    },
  },
  errors: {
    start: "OpenSpindle n’a pas pu démarrer",
    log: "Le journal n’a pas été exporté",
    unexpected: "OpenSpindle a rencontré une erreur",
    unexpectedDetail:
      "{{name}} : {{message}}\n\nIdentifiant de l’erreur : {{id}}",
    crashing: "OpenSpindle plante à répétition",
    crashingDetail:
      "La page de la fenêtre a planté plusieurs fois et n’a pas été rechargée. Redémarrez OpenSpindle pour réessayer.",
    trace: "La trace du protocole n’a pas été exportée",
    licenses: "Les licences open source n’ont pas pu être lues",
    licensesDetail: "Le journal d’OpenSpindle contient les détails.",
  },
  updates: {
    disabled: "Cette copie d’OpenSpindle ne se met pas à jour toute seule.",
    disabledPackaged:
      "Elle a été fabriquée sans dépôt de versions à consulter. Les copies installées depuis les versions publiées d’OpenSpindle se mettent à jour toutes seules.",
    disabledDev:
      "Les lancements de développement ne recherchent pas les mises à jour. Les copies installées depuis les versions publiées d’OpenSpindle se mettent à jour toutes seules.",
    downloading: "OpenSpindle {{version}} est en cours de téléchargement.",
    downloadingDetail:
      "Vous pouvez continuer à travailler : OpenSpindle propose de redémarrer une fois le téléchargement terminé, et installe la mise à jour quand vous quittez.",
    current: "OpenSpindle est à jour.",
    currentDetail: "La version {{version}} est la plus récente.",
    failed: "OpenSpindle n’a pas pu rechercher les mises à jour.",
    ready: "OpenSpindle {{version}} est prêt à être installé.",
    readyDetail:
      "Redémarrez maintenant pour l’installer ; sinon, l’installation se fera la prochaine fois que vous quitterez OpenSpindle.",
    restart: "Redémarrer maintenant",
    later: "Plus tard",
    notes: "Notes de version",
    switchingPower: "La prise de la machine est en cours de commande.",
    switchingPowerDetail:
      "La mise à jour n’a pas été installée. Une fois la commande terminée, choisissez à nouveau « Redémarrer pour installer la mise à jour… ».",
    notifyTitle: "OpenSpindle {{version}} est prêt",
    notifyBody:
      "L’installation se fait quand vous quittez. Cliquez pour voir les nouveautés ou redémarrer maintenant.",
  },
  supervision: {
    alert: "Alerte de surveillance : {{job}}",
    look: "Regardez la machine. OpenSpindle ne l’a pas arrêtée.",
  },
}
