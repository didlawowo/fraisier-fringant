import type { UiResources } from "../en"

export const frShell: UiResources["shell"] = {
  tabs: {
    workspace: "Espace de travail",
    prepare: "Préparer",
    measure: "Mesurer",
    job: "Usiner",
    device: "Machine",
    panel: "Panneau",
    running: "(en cours)",
  },
  machine: {
    states: {
      disconnected: "Machine non connectée",
      connecting: "Connexion en cours",
      ready: "Machine prête",
      moving: "Machine en mouvement",
      paused: "Machine en pause",
      alarm: "Machine en alarme",
      unknown: "État inconnu",
    },
    choose: "Choisir la machine…",
    closeDrawer: "Fermer le volet Machine",
    simulation: "Simulation",
  },
  power: {
    states: {
      on: "Alimentation : allumée",
      off: "Alimentation : éteinte",
      unavailable: "Alimentation : prise hors ligne",
      unknown: "Alimentation : état inconnu",
    },
    steps: {
      "turning-off": "Extinction de la prise…",
      waiting: "Éteinte. Attente de 10 s avant de la rallumer…",
      reaching:
        "Éteinte. Attente d’une réponse de la prise avant de la rallumer…",
      "turning-on": "Allumage de la prise…",
    },
    leftOff: {
      off: "Redémarrage échoué : éteinte, pas rallumée",
      maybe: "Redémarrage échoué : peut-être éteinte",
    },
    leftOffBadge: {
      off: "Éteinte, pas rallumée",
      maybe: "Peut-être éteinte",
    },
    on: "Allumer…",
    off: "Éteindre…",
    restart: "Redémarrer la machine…",
    cancel: "Annuler",
    close: "Fermer",
    working: "En cours…",
    refusedTitle: "La machine travaille",
    confirm: {
      on: {
        title: "Allumer la machine ?",
        body: "La prise « {{outlet}} » s’allume et la machine démarre. Elle peut faire sa prise d’origine toute seule : ses axes bougent alors. Vérifiez que rien ne les gêne.",
        action: "Allumer",
      },
      off: {
        title: "Éteindre la machine ?",
        body: "La prise « {{outlet}} » coupe aussitôt le courant de la machine. Elle reste éteinte jusqu’à ce que vous la rallumiez.",
        action: "Éteindre",
      },
      restart: {
        title: "Redémarrer la machine ?",
        body: "La prise « {{outlet}} » coupe aussitôt le courant de la machine, puis le rétablit après 10 s. La machine peut faire sa prise d’origine toute seule en démarrant : ses axes bougent alors. Vérifiez que rien ne les gêne.",
        action: "Redémarrer",
      },
    },
    done: {
      on: "La machine est allumée",
      off: "La machine est éteinte",
      restart: "La machine a été redémarrée",
      onBody:
        "La prise se déclare allumée. La machine met un moment à revenir sur le réseau ; choisissez-la ensuite dans le menu de la machine si elle n’est pas connectée.",
      offBody: "La prise se déclare éteinte.",
    },
    failed: {
      leftOffTitle: "Éteinte, PAS rallumée",
      leftOffBody:
        "Le courant de la machine a été coupé et la prise ne se déclare pas rallumée. OpenSpindle ne réessaie pas tout seul : utilisez Allumer dès que le réseau est revenu.",
      onTitle: "La prise n’a pas confirmé l’allumage",
      offTitle: "La prise n’a pas confirmé l’extinction",
      restartTitle: "Redémarrage interrompu : extinction non confirmée",
      maybeOffBody:
        "La machine est peut-être éteinte, même si la prise se dit encore allumée : l’ordre a été envoyé. OpenSpindle continue de lire la prise pendant deux minutes et n’envoie rien de plus. Pour rallumer la machine, utilisez Allumer.",
      unconfirmedBody:
        "OpenSpindle n’a rien envoyé de plus et ne réessaie pas tout seul. Vérifiez la machine.",
      refusedTitle: "Rien n’a été envoyé à la prise",
      unknownTitle: "L’issue de la commande est inconnue",
      unknownBody:
        "L’ordre a peut-être été envoyé à la prise. OpenSpindle ne réessaie pas tout seul. Vérifiez la machine.",
      state: {
        on: "La prise indique maintenant : allumée.",
        off: "La prise indique maintenant : éteinte.",
        unavailable: "La prise est hors ligne : son état est inconnu.",
        unknown: "La prise est illisible : son état est inconnu.",
      },
    },
  },
  program: "G-code et console",
  panel: {
    region: "Panneau machine, 480 × 320",
    follow: "Suivi",
    controls: "Commandes",
    tool: "Outil",
    requestedTool: "demandé",
  },
  drop: {
    overlay: "Déposez des fichiers NC ou un projet",
    oneProjectAtATime:
      "Ouvrez un seul projet STEP-NC à la fois, séparément des programmes NC.",
  },
  dialogs: {
    connectDevice: "Connecter une machine",
  },
  questionnaire: {
    previous: "Précédent",
    next: "Suivant",
  },
  import: {
    verbImport: "Importer",
    verbUpdate: "Mettre à jour",
    titleFile: "{{verb}} {{file}}",
    titlePrograms_one: "{{verb}} {{count}} programme",
    titlePrograms_other: "{{verb}} {{count}} programmes",
    plateOne: "Vers quelle plaque va {{file}} ?",
    plateMany: "Vers quelle plaque vont les programmes ?",
    newPlate: "Une nouvelle plaque",
    splitTitle: "Diviser {{file}} en opérations ?",
    byTool: "Par outil",
    byToolpath: "Par parcours d’outil",
    noSplitting: "Pas de division",
    oneOperation: "Une seule opération.",
    parts_one: "{{count}} opération : {{names}}",
    parts_other: "{{count}} opérations : {{names}}",
    issueInFile: "{{lines}} de {{file}}.",
    issueInMany_one: "Dans {{file}} et {{count}} autre programme.",
    issueInMany_other: "Dans {{file}} et {{count}} autres programmes.",
    addedOperations_one: "{{count}} opération ajoutée.",
    addedOperations_other: "{{count}} opérations ajoutées.",
    importedPlates_one: "{{count}} plaque importée.",
    importedPlates_other: "{{count}} plaques importées.",
    combined_oneOperation_onePlate:
      "{{operations}} opération ajoutée et {{plates}} plaque importée.",
    combined_oneOperation_otherPlates:
      "{{operations}} opération ajoutée et {{plates}} plaques importées.",
    combined_manyOperations_onePlate:
      "{{operations}} opérations ajoutées et {{plates}} plaque importée.",
    combined_manyOperations_otherPlates:
      "{{operations}} opérations ajoutées et {{plates}} plaques importées.",
    updateGone: "L’opération à mettre à jour n’existe plus.",
    upToDate: "{{name}} est à jour.",
    updated: "Mise à jour de {{name}}.",
  },
  error: {
    title: "Une erreur est survenue",
    errorId: "Identifiant d’erreur",
    copy: "Copier",
    copied: "Copié",
    downloadLog: "Télécharger le journal",
    openIssue: "Ouvrir une issue GitHub",
    send: "Envoyer le rapport",
    sending: "Envoi…",
    sent: "Rapport envoyé",
    report: "Signaler…",
    tryAgain: "Réessayer",
    doingWhat: "Que faisiez-vous ?",
    attachLog: "Joindre le journal",
    attachProject: "Joindre le projet ({{name}})",
    notSent: "Le rapport n’a pas été envoyé : {{message}}",
    logNotSaved: "Le journal n’a pas été enregistré : {{message}}",
  },
  project: {
    measured: {
      title: "Ce plateau a déjà été mesuré",
      description:
        "Mesuré le {{date}}. Un contrôle rapide dit si quelque chose a bougé depuis.",
      check: "Contrôler",
      resume: "Reprendre la mesure",
      restart: "Le plateau a changé : tout reprendre",
    },
    lostWarning:
      "Sinon, les modifications non enregistrées du projet en cours sont perdues.",
    dontSave: "Ne pas enregistrer",
    cancel: "Annuler",
    saving: "Enregistrement…",
    openTitle: "Enregistrer avant d’ouvrir ?",
    openDescription_one: "Ouvrir {{file}} avec {{count}} plaque.",
    openDescription_other: "Ouvrir {{file}} avec {{count}} plaques.",
    saveAndOpen: "Enregistrer et ouvrir",
    newTitle: "Enregistrer avant de démarrer un nouveau projet ?",
    newDescription: "Démarre un nouveau projet avec une Plaque 1 vide.",
    saveAndStart: "Enregistrer et démarrer",
    leftOut_one: "{{count}} champ ignoré",
    leftOut_other: "{{count}} champs ignorés",
    photoNotSaved:
      "La photo du plateau n’a pas pu être préparée. Le projet s’enregistre sans elle.",
    photoUnreadable:
      "La photo du plateau n’a pas pu être lue. Le reste du projet est ouvert.",
    leftOutExplain_one:
      "Cette version d’OpenSpindle ne l’utilise pas, et l’enregistrement du projet ne le conserve pas.",
    leftOutExplain_other:
      "Cette version d’OpenSpindle ne les utilise pas, et l’enregistrement du projet ne les conserve pas.",
    moreFields: "{{count}} de plus",
    openedTitle: "Projet ouvert : {{file}}",
    openedDescription: "Examinez ce qui a changé à l’ouverture du projet.",
    done: "Terminé",
  },
  storage: {
    libraryTitle: "Bibliothèques d’outils et de matières",
    fixtureTitle: "Bibliothèque de montages",
    newerTitle:
      "Les données enregistrées viennent d’un OpenSpindle plus récent",
    unreadableTitle: "Les données enregistrées n’ont pas pu être restaurées",
    partialTitle: "Certaines données enregistrées n’ont pas pu être restaurées",
    nothingOverwritten:
      "Rien n’a été écrasé. Enregistrez une copie pour conserver l’original, puis choisissez comment continuer.",
    copySaved: "Copie enregistrée sous {{file}}",
    backedUp: "Les données d’origine ont été sauvegardées.",
    saveCopy: "Enregistrer une copie…",
    quit: "Quitter",
    continueWithout: "Continuer sans les restaurer",
    clearFresh: "Effacer et repartir à zéro",
    libraryNotSaved:
      "Les modifications des bibliothèques d’outils et de matières ne sont pas enregistrées",
    fixturesNotSaved:
      "Les modifications de la bibliothèque de montages ne sont pas enregistrées",
  },
  linkedFile: {
    unlinked: "N’est lié à aucun fichier sur le disque.",
    checking: "Vérification du fichier sur le disque…",
    current: "Dernière version du fichier sur le disque.",
    changed: "Modifié sur le disque le {{when}}.",
    missing: "Introuvable sur le disque.",
    unreadable: "Lecture impossible du fichier sur le disque : {{reason}}",
    replace: "Remplacer le fichier",
    update: "Mettre à jour",
  },
  supervision: {
    watching: "Surveillé",
    waiting: "Surveillance en préparation",
    acknowledge: "J’ai vu",
    alert: {
      "part-moved": "La pièce a peut-être bougé",
      "camera-silent": "La caméra n’envoie plus d’images",
      "machine-frozen": "La machine semble ne plus répondre",
      "tool-lost": "L’outil est peut-être perdu",
      other: "La surveillance signale un problème",
    },
    alertFrom: "{{job}}, {{time}}",
    look: "Regardez la machine. OpenSpindle ne l’a pas arrêtée.",
    lost: "Le travail n’est plus surveillé",
    lostDetail: "Le serveur de surveillance ne répond pas.",
    disconnected: "Le travail n’est plus surveillé",
    disconnectedDetail:
      "La connexion à la machine est perdue. Son programme continue peut-être.",
    refused: "Le travail n’est pas surveillé",
    refusedDetail:
      "Le serveur de surveillance refuse le jeton d’accès, ou celui-ci manque.",
    blind: "La surveillance ne voit rien",
    blindDetail: "Elle ne reçoit aucune image exploitable.",
    off: "Le travail n’est pas surveillé",
    offDetail: "La surveillance est désactivée sur son serveur.",
    settings: "Réglages",
  },
}
