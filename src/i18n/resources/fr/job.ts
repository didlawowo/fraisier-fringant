import type { UiResources } from "../en"

export const frJob: UiResources["job"] = {
  monitor: {
    unknown: "Estimation indisponible",
    estimate: "Durée estimée {{duration}} · Fin vers {{time}} hors pauses",
    moving: "Machine en mouvement",
    simulation: "Simulation : la machine ne bouge pas",
    simulatedMachine: "Machine simulée : rien ne bouge en vrai",
    elapsed: "Temps passé {{time}}",
    pausedLeft: "{{time}} restantes, en pause",
  },
  supervision: {
    stopPhoto: "Arrêter après ce mouvement",
    takePhoto: "Vérifié · Dégager et photographier le plateau",
    photo:
      "Déplacement pour la photo · Vérifier la sonde, la cause des alarmes, le câble, le dégagement et la course Y. Cette demande ne lance aucun palpage.",
    contour:
      "Relevé caméra · Quatre coins extérieurs, 24 contacts. Chaque cycle redéfinit le zéro XYZ. Vérifier chaque approche et le trajet vers le capteur d’outil. La photo ne garantit pas les dégagements.",
    reference:
      "Confirmer que le premier point est sur le support plan et qu’aucune fixation n’a été palpée. Cette grille terminée sert uniquement à une estimation.",
    share: "Confirmer et partager la grille avec MCP",
    title: "MCP · palpage supervisé",
    warning:
      "Six contacts redéfinissent le zéro XYZ. Avant le départ, vérifier la sonde, la transition du signal, la cause des alarmes, les origines, le support, le capteur d’outil, le câble, les fixations et tout le trajet affiché.",
    geometry:
      "{{corner}} · départ machine XY {{x}} / {{y}} mm · recherches {{dx}} / {{dy}} mm · profondeur {{z}} mm",
    read: "Lire le signal de sonde au repos",
    confirm: "J’ai vérifié la sonde, les références et le trajet",
    reject: "Écarter la demande",
    triggered: "Signal actif ou indisponible. Contrôler la sonde.",
    blocked:
      "Vérifier la demande et relire le signal au repos avant le départ.",
    failed: "Passerelle de palpage indisponible. Vérifier le dossier privé.",
  },
  status: {
    upNext: "À suivre",
    running: "En cours",
    waiting: "En attente",
    done: "Terminé",
    failed: "Échoué",
    stopped: "Arrêté",
    notRun: "Non exécuté",
  },
  list: {
    aria: "Étapes du travail",
    toggle: "Voir les étapes",
  },
  checks: {
    title: "Vérifications",
    passedAt: "Réussies avant le lancement à {{time}}.",
  },
  upload: {
    title: "Envoi",
    description:
      "Le programme est écrit dans le stockage de la machine puis relu avant son démarrage.",
    parts_one: "{{size}} envoyé en {{count}} partie, relu.",
    parts_other: "{{size}} envoyé en {{count}} parties, relues.",
    single: "{{size}} envoyé et relu.",
  },
  finish: {
    title: "Fin",
    description:
      "Le travail se termine quand la machine confirme la fin du programme.",
    finishingTitle: "Fin",
    finishingDescription:
      "Les derniers blocs s’exécutent. Le travail se termine quand la machine le confirme.",
    cleaningTitle: "Nettoyage du plateau",
    cleaningDescription:
      "Le nettoyage du plateau s’exécute après le programme. Le travail se termine quand la machine le signale terminé.",
    overdue:
      "Cela prend plus de temps que prévu. Le travail reste suivi ; vérifiez la machine.",
  },
  running: {
    machineRuns:
      "La machine exécute le programme ; la chronologie suit sa ligne.",
  },
  summary: {
    at: "au niveau de",
    anchorFallback: "son repère",
    noPlate: "Aucune plaque",
    runAt: "Lancement à {{time}}",
    startedElsewhere:
      "Démarré hors de cette fenêtre ; sa plaque est inconnue ici.",
    grid: "Sonde {{columns}} × {{rows}} points sur {{width}} × {{depth}} mm.",
    outlineToolpath:
      "Suit les limites du parcours d’outil de la plaque avec la pointe de la sonde.",
    outlineEdges: "Suit {{names}} avec la pointe de la sonde.",
    missingEdge: "un bord {{side}} manquant",
    noToolChange: "{{kind}} sans changement d’outil.",
    touchOff: {
      touchesTop: "Touche le dessus de la matière",
      belowProbe: "sous la sonde",
      setsWorkZ: "et définit le",
      there: "à cet endroit.",
    },
    origin: {
      finds: "Repère",
      from: "depuis",
      fromProbe: "depuis la position de la sonde",
      at: "au point",
      setsOrigin: "et définit l’origine de travail à cet endroit.",
    },
  },
  grid: {
    probing: "La machine sonde la grille.",
    failed: "La machine n’a pas pu terminer la grille.",
    completed: "La machine a mesuré la grille et compense le Z en conséquence.",
  },
  probe3d: {
    acrossXY: "X et Y",
    outsideCorner: "le coin {{corner}}",
    insideCorner: "le coin intérieur {{corner}}",
    pocketCenter: "le centre de la poche en {{axes}}",
    bossCenter: "le centre du bossage en {{axes}}",
    probing: "La machine sonde {{target}}.",
    stoppedBefore:
      "La machine a cessé de sonder {{target}} avant de le trouver.",
    noContacts:
      "La machine n’a pas signalé tous les contacts de la routine ; l’endroit où elle a trouvé {{target}} est inconnu.",
    featureCorner: "coin",
    featureCenter: "centre",
    foundIntro: "{{feature}} trouvé : origines",
    foundThere: "définies là, en machine",
    foundAnd: "et",
    foundOnTop: "sur le dessus touché",
    stockPlaced:
      "La matière de la plaque est posée sur le coin palpé, avec l’épaisseur mesurée de {{height}} mm.",
    stockPlacedUnmeasured:
      "La matière de la plaque est posée sur le coin palpé. Son épaisseur n’a pas été mesurée : elle garde la sienne.",
    stockNotPlaced: "La matière n’a pas pu être posée sur le coin palpé.",
  },
  facts: {
    top: "Dessus",
    pocket: "Poche",
    boss: "Bossage",
    contacts: "Contacts",
    stockTop: "Dessus de la matière",
    stockHeight: "Épaisseur mesurée",
    stockHeightUnmeasured:
      "Aucune : pas de mesure de la sonde au capteur d'outil dans cette opération",
    grid: "Grille",
    measured: "Mesurés",
    range: "Écart",
  },
  sensor: {
    probeAtSensor: "Sonde au capteur",
    probe3dAtSensor: "Sonde 3D au capteur",
    toolAtSensor: "Outil au capteur",
    toolNAtSensor: "T{{tool}} au capteur",
  },
  touch: {
    atMachine: "Dessus de la matière touché en machine",
    work: "travail",
    setWork: "et Z de travail à",
    there: "défini à cet endroit.",
    g38Only:
      "La machine ne transmet pas la mesure de ce toucher : elle touche avec G38.2.",
    anchorOnly:
      "La machine ne transmet ses mesures que lorsqu’elle palpe depuis un repère enregistré, l’origine de travail restant relative à celui-ci.",
  },
  transfer: {
    preparingTitle: "Préparation de la machine",
    preparingDescription:
      "Vérification de la prise d’origine et de l’état de la machine, puis application des aides de la plaque.",
    uploadingTitle: "Envoi du programme",
    uploadingDescription:
      "Le programme est écrit dans le stockage de la machine.",
    uploadingPart: "Envoi de {{part}}",
    partsDescription:
      "Le programme est trop volumineux pour un seul fichier ; il est envoyé en parties coupées à ses changements d’outil. Chaque partie est écrite dans le stockage de la machine avant la lecture de la première.",
    verifyingTitle: "Vérification de l’envoi",
    verifyingDescription:
      "Chaque octet est relu et comparé avant le démarrage du programme.",
    verifyingPart: "Vérification de {{part}}",
    startingTitle: "Démarrage du programme",
    startingDescription:
      "En attente que la machine signale le programme en cours d’exécution.",
    progressAria: "Progression de l’envoi",
  },
  stopNotice: {
    title: "Arrêté à votre demande",
    locked:
      "La machine s’est verrouillée d’elle-même, comme après chaque arrêt. Il faut la déverrouiller, puis refaire sa prise d’origine avant le prochain travail.",
    home: "Prise d’origine à refaire avant le prochain travail : la position de la machine peut avoir changé.",
  },
  outcome: {
    completedTitle: "Travail terminé",
    completedDescription: "La machine a signalé la fin du programme.",
    cutTitle: "Usinage terminé",
    cutDescription: "Le programme est fini et la machine est arrêtée.",
    dryTitle: "Passage à blanc terminé",
    dryMark: "Repère du passage à blanc atteint",
    dryDescription:
      "La fraise est restée au-dessus de la matière : rien n’a été usiné.",
    stoppedTitle: "Travail arrêté",
    stoppedDescription:
      "La machine a été arrêtée. Faites sa prise d’origine dans l’onglet Machine avant le prochain travail.",
    failedTitle: "Travail interrompu",
    failedDescription: "La machine a interrompu le programme.",
    unverifiedTitle: "Fin non vérifiée",
    unverifiedDescription:
      "La machine n’a pas confirmé comment le programme s’est terminé. Vérifiez la machine avant de relancer.",
    lostTitle: "Connexion perdue",
    lostDescription:
      "Le travail est peut-être encore en cours sur la machine. Vérifiez-la avant de vous reconnecter.",
    stopHint:
      "La machine a été arrêtée. Faites sa prise d’origine dans l’onglet Machine avant le prochain travail.",
  },
  part: {
    of: "Partie {{number}} sur {{count}}",
  },
  phase: {
    noJob: "Aucun travail",
    preparing: "Préparation",
    uploading: "Envoi",
    stepPart: "{{step}} {{part}}",
    verifying: "Vérification",
    starting: "Démarrage",
    running: "En cours",
    toolChange: "Changement d’outil",
    installTool: "Monter T{{tool}}",
    reviewHeightMap: "Revoir la carte de hauteur",
    pausedBeforeOperation: "Pause avant l’opération",
    programPause: "Pause du programme",
    paused: "En pause",
    cleaningBed: "Nettoyage du plateau",
    finishing: "Fin",
    completed: "Terminé",
    stopped: "Arrêté",
    failed: "Interrompu",
    unverified: "Fin non vérifiée",
    lost: "Connexion perdue",
  },
  progress: {
    aria: "Progression du programme",
    lineOf: "Ligne {{line}} sur {{total}}",
  },
  faults: {
    title_one: "La machine a signalé une erreur",
    title_other: "La machine a signalé {{count}} erreurs",
    line: "Ligne {{line}} : ",
  },
  machine: {
    unavailable: "Indisponible.",
  },
  check: {
    neighbours: "Les découpes ne gênent rien autour",
    centerUnconfirmed:
      "Le centre de {{operation}} n’a pas été confirmé : refaites son passage à blanc, puis confirmez qu’il est bien centré.",
    device: "Machine connectée",
    program: "Aucune autre erreur sur la plaque",
    platesClear: "Plaques espacées les unes des autres",
    platesOverlap:
      "Sa matière touche celle de {{plate}} ; écartez-les sur le plateau.",
    probeClear:
      "La sonde passe à bonne distance des bords et des autres pièces",
    probeTheStock: "la matière",
    probeStartOffHits:
      "{{operation}} : la sonde part hors du dessus de {{piece}}, et sa première touche n'y trouvera rien. Pointez de nouveau le départ dessus.",
    probeStartOffNear:
      "{{operation}} : la sonde part à moins de {{margin}} mm des bords palpés de {{piece}}, et pourrait manquer son dessus si {{piece}} n'est pas tout à fait là où la vue 3D la place. Pointez le départ plus à l'intérieur.",
    probeLandsOnPieceHits:
      "{{operation}} : la sonde descend sur le bord de {{piece}}. Portez cette distance à au moins {{distance}} mm, puis pointez de nouveau le départ.",
    probeLandsOnPieceNear:
      "{{operation}} : la sonde descend à moins de {{margin}} mm du bord de {{piece}}, et pourrait se poser sur l'arête si {{piece}} n'est pas tout à fait là où la vue 3D la place. Portez cette distance à au moins {{distance}} mm, puis pointez de nouveau le départ.",
    probeBelowPiece:
      "{{operation}} : la sonde descend sous {{piece}}, épaisse de {{thickness}} mm seulement, jusqu'à ce sur quoi elle repose. Réglez la profondeur sous {{thickness}} mm.",
    probeLandsOnHits:
      "{{operation}} : la sonde descend sur {{name}}. Déplacez le départ, ou écartez les pièces.",
    probeLandsOnNear:
      "{{operation}} : la sonde descend à moins de {{margin}} mm de {{name}}, et pourrait s'y poser si cette pièce n'est pas tout à fait là où la vue 3D la place. Déplacez le départ, ou écartez les pièces.",
    probeSweepsHits:
      "{{operation}} : en revenant vers le bord de {{piece}}, la sonde heurte {{name}}. Déplacez le départ le long du bord, ou déplacez {{name}}.",
    probeSweepsNear:
      "{{operation}} : en revenant vers le bord de {{piece}}, la sonde passe à moins de {{margin}} mm de {{name}}, et pourrait la heurter si cette pièce n'est pas tout à fait là où la vue 3D la place. Déplacez le départ le long du bord, ou déplacez {{name}}.",
    probeTravelsHits:
      "{{operation}} : à la hauteur Z du départ, la sonde heurte {{name}} en se déplaçant. Montez Z au-dessus, ou laissez Z vide pour vous déplacer à la hauteur de dégagement.",
    probeTravelsNear:
      "{{operation}} : à la hauteur Z du départ, la sonde passe à moins de {{margin}} mm de {{name}}, qui est plus haut. Montez Z au-dessus, ou laissez Z vide pour vous déplacer à la hauteur de dégagement.",
    probeNearPhoto:
      "{{operation}} : la sonde passe à moins de {{margin}} mm de {{name}}, dont la position a été lue sur la photo du plateau. Vérifiez sa position sur le plateau, corrigez-la au besoin puis verrouillez cette pièce, ou déplacez le départ.",
    probeStartTooLow:
      "{{operation}} : le Z du départ fait descendre la sonde dans {{piece}}, dont le dessus est à Z {{top}}. Réglez Z au moins 1 mm plus haut, ou laissez Z vide pour chercher depuis la hauteur de dégagement.",
    probeStartCutoutHits:
      "{{operation}} : la sonde part au-dessus d'une découpe de la matière, et sa première touche ne trouvera rien. Pointez le départ sur la matière.",
    probeStartCutoutNear:
      "{{operation}} : la sonde part à moins de {{margin}} mm d'une découpe de la matière, et pourrait manquer son dessus. Pointez le départ plus loin d'elle.",
    probeSideCutoutHits:
      "{{operation}} : une découpe retire le bord de la matière là où la sonde doit le toucher. Déplacez le départ le long du bord, ou palpez un autre coin.",
    probeSideCutoutNear:
      "{{operation}} : la sonde doit toucher le bord de la matière à moins de {{margin}} mm d'une découpe, et pourrait le manquer. Déplacez le départ le long du bord, ou palpez un autre coin.",
    probeOutOfTravel:
      "{{operation}} : la sonde descend hors de la zone de travail de la machine. Palpez un autre coin, ou déplacez la matière.",
    cutsHeld: "Les pièces découpées restent tenues",
    tabs_one: "{{operation}} : {{count}} attache",
    tabs_other: "{{operation}} : {{count}} attaches",
    partLoose:
      "{{operation}} a moins de deux attaches : la pièce peut se détacher pendant la coupe.",
    tools: "Outils attribués",
    operations: "Opérations prêtes",
    designRules: "Règles de conception respectées",
    material: "Le programme laisse la pièce voulue",
    matchesMachine: "La plaque correspond à la machine",
    transfer: "Le programme peut être envoyé",
    machine: "Machine prête",
    failing: {
      device: "Machine non connectée",
      neighbours: "Une découpe gêne ce qui l’entoure",
      "plates-clear": "Des plaques se touchent",
      "probe-clear": "La sonde passerait trop près d’un bord ou d’une pièce",
      program: "La plaque a un problème",
      tools: "Un outil ne convient pas",
      operations: "Une opération est à corriger",
      "design-rules": "Des règles de conception ne sont pas respectées",
      material: "L’usinage de la pièce a un problème",
      setup: "La plaque ne correspond pas à la machine",
      transfer: "Le programme ne peut pas être envoyé",
      machine: "La machine n’est pas prête",
    },
    subject: {
      device: "Connexion à la machine",
      neighbours: "Place des découpes",
      "plates-clear": "Espace entre les plaques",
      "probe-clear": "Passage de la sonde",
      "cuts-held": "Tenue des pièces découpées",
      program: "Contenu de la plaque",
      tools: "Outils",
      operations: "Opérations",
      "design-rules": "Règles de conception",
      material: "Usinage de la pièce",
      setup: "Accord entre la plaque et la machine",
      transfer: "Envoi du programme",
      machine: "État de la machine",
    },
    connecting: "Connexion…",
    connectFirst: "Connectez d’abord une machine.",
    waitsForPlate: "En attente d’une plaque.",
    waitsForDevice: "En attente d’une machine connectée.",
    waitsForCompiled: "En attente d’une plaque sans erreur.",
    checkingMaterial:
      "Vérification de ce que le programme enlève autour de la pièce…",
    materialFailed: "L’usinage de la pièce n’a pas pu être vérifié.",
    checkingProgram:
      "Vérification du programme selon le dialecte de la machine…",
    noProgram: "Il n’y a pas de programme à vérifier.",
    machineCannotStart:
      "La machine ne peut pas démarrer de programme pour le moment.",
    notYet: "pas encore.",
    blocker: "{{label}} : {{reason}}",
    more: "(+{{count}} de plus)",
    errors_one: "{{count}} erreur",
    errors_other: "{{count}} erreurs",
    warnings_one: "{{count}} avertissement",
    warnings_other: "{{count}} avertissements",
    sentParts_one:
      "Envoyé en {{count}} partie, coupée aux changements d’outil ; chaque partie est envoyée avant la lecture de la première.",
    sentParts_other:
      "Envoyé en {{count}} parties, coupées aux changements d’outil ; chaque partie est envoyée avant la lecture de la première.",
    linesAdjusted:
      "{{lines}} lignes ajustées pour la machine ; voir la liste G-code.",
    passes: "Réussie",
    fails: "Échouée",
    waiting: "En attente",
    passesWithWarning: "Réussie avec un avertissement",
    problemsAria: "{{label}} : problèmes",
    errorAria: "Erreur",
    warningAria: "Avertissement",
    preflight: "Vérifications préalables",
    preflightReady: "Vérifications préalables : prêt à lancer",
    preflightWaiting:
      "Le lancement devient disponible quand toutes les vérifications réussissent.",
    preflightParts:
      "Le lancement envoie le programme de cette plaque en {{parts}} parties, coupées à ses changements d’outil.",
    preflightExact:
      "Le lancement envoie exactement le programme de cette plaque.",
    todoAria: "Vérifications de lancement à faire",
    passedAria: "Vérifications de lancement réussies",
    allPass_one: "{{count}} vérification réussie",
    allPass_other: "Les {{count}} vérifications sont réussies",
    morePass_one: "{{count}} vérification de plus réussit",
    morePass_other: "{{count}} vérifications de plus réussissent",
  },
  fix: {
    openDevice: "Ouvrir la machine",
    openPrepare: "Ouvrir Préparer",
    openOperation: "Ouvrir l’opération",
    connect: "Connecter",
    showInPrepare: "Voir dans Préparer",
    checkAgain: "Relancer le contrôle",
    readingAnchors: "Lecture des repères…",
  },
  details: {
    kind: "Type",
    vendor: "Fabricant",
    product: "Référence",
    material: "Matière",
    coating: "Revêtement",
    notes: "Notes",
  },
  toolChange: {
    startedOutside:
      "Ce travail a été lancé en dehors de cette fenêtre, sa table d’outils de plaque est donc inconnue.",
    unknownNumber: "La machine n’a pas indiqué quel outil elle attend.",
    notInTable:
      "T{{number}} n’est pas dans la table d’outils de la plaque telle qu’elle a été exécutée.",
    noLibraryTool:
      "T{{number}} n’avait aucun outil de bibliothèque attribué lors de l’exécution du travail.",
    dialogTitle: "Changer l’outil",
    mountProbe: "Monter la sonde",
    mountCutter: "Monter la fraise de {{diameter}} mm",
    checks: "À vérifier",
    probeTight: "La sonde est serrée et droite.",
    probeClean: "Sa petite bille est propre et intacte.",
    probeCable: "Le câble ne gêne rien.",
    probeStored: "La sonde est retirée et rangée.",
    cutterTight: "La fraise est serrée.",
    coverClosed: "Le capot est fermé.",
    probeInPlace: "La sonde est en place",
    cutterInPlace: "L’outil est en place",
    cancelMeasure: "Annuler la mesure",
    cancelJob: "Annuler l’usinage",
    cancelProbing: "Annuler le palpage",
    resumesWith: "Le travail reprend avec {{name}} après confirmation.",
    resumes: "Le travail reprend après confirmation.",
    dismiss: "Ignorer",
    confirming: "Confirmation…",
    install: "Installer {{slot}}",
    changeTool: "Changer l’outil",
    atcWaiting: "La machine attend son changeur d’outils.",
    manualWaiting:
      "La machine attend, broche arrêtée. Installez l’outil, puis confirmez qu’il est en place.",
  },
  pause: {
    beforeOperation: "En pause avant {{name}}",
    beforeNext: "En pause avant l’opération suivante",
    beforeOperationDescription:
      "La plaque s’arrête ici avant cette opération. Vérifiez le montage, puis reprenez.",
    programTitle: "Pause du programme",
    programDescription:
      "Le programme s’arrête ici{{where}}{{within}}. Reprenez quand vous êtes prêt.",
    atLine: " à la ligne {{line}}",
    inOperation: " dans {{name}}",
    heldTitle: "En pause",
    heldDescription:
      "La machine maintient le programme. La reprise continue depuis ce point.",
  },
  readout: {
    region: "État de la machine",
    temperature: "Température de la broche, °C",
    speed: "Vitesse de broche, tr/min",
    vacuum: "Puissance d’aspiration, %",
    air: "Puissance d’air de broche, %",
    feed: "Avance, mm/min",
    off: "Arrêté",
    on: "Actif",
  },
  anchor: {
    followHint:
      "La machine conserve ses autres repères comme des décalages par rapport au premier, et les configurations du plateau conservent les leurs par rapport à lui aussi ; ils se déplacent donc avec lui sauf s’ils restent où ils sont.",
    name: "Repère {{number}}",
    changeLabel: "{{name}} {{axis}}",
    fromLabel: "{{name}} {{axis}} depuis {{origin}}",
    bedSetups: "les repères des configurations du plateau",
    savedAs: "Enregistré comme « {{name}} ».",
    resetNote:
      "Réinitialisez la machine pour que ses propres déplacements l’utilisent.",
    savedInBed: "Enregistré comme « {{name}} » de {{bed}}.",
    save: "Enregistrer comme repère",
    dialogTitle: "Enregistrer comme repère ?",
    toolSetterNote:
      "La place aussi son palpeur d’outil et son magasin d’outils par rapport à {{name}}, une fois réinitialisée.",
    resetUseNote: "La machine l’utilise une fois réinitialisée.",
    bedNote:
      "{{bed}} le conserve depuis {{origin}} ; les plaques dessus le suivent.",
    anchorField: "Repère",
    newInBed: "Nouveau repère dans {{bed}}",
    moveWith: "Déplacer {{others}} avec lui",
    listSeparator: " et ",
    tableAnchor: "Repère",
    tableMachineMm: "Machine · mm",
    tableMm: "mm",
    cancel: "Annuler",
    writeAnchors: "Écrire les repères",
    saveAnchor: "Enregistrer le repère",
    writing: "Écriture…",
  },
  cut: {
    rapid: "Déplacement rapide",
    probe: "Palpage",
    air: "Ne coupe pas",
    unknownShape: "Forme d’outil inconnue",
    calculating: "Calcul…",
    unavailable: "Indisponible",
    tool: "Outil",
    depth: "Profondeur de coupe",
    width: "Largeur de coupe",
    below: "Sous le haut de la matière",
  },
  controls: {
    stop: "Arrêter",
    stopping: "Arrêt…",
    pause: "Pause",
    resume: "Reprendre",
    run: "Lancer",
    cut: "Usiner",
    sending: "Envoi…",
    confirmInstalled: "Confirmer l’installation",
    dismiss: "Effacer",
    toolbarAria: "Contrôles du travail",
    keepTool: "Conserver T{{tool}}",
    keepToolHint:
      "La machine tient T{{tool}}, le premier outil du programme. Conservé, le travail démarre sans s’arrêter pour le changer ni le mesurer : c’est avec lui que vous réglez un moment le Z d’origine.",
  },
  settings: {
    region: "Réglages",
    vacuum: "Aspiration",
    air: "Air de broche",
  },
  timeline: {
    start: "Début",
    line: "Ligne {{line}}",
    probePoint: " · Point de palpage {{point}}",
    probePointShort: ", point de palpage {{point}}",
    sectionAria: "Chronologie du programme",
    previewTitle: "Aperçu du parcours d’outil",
    playback: "Lecture",
    playbackSpeedAria: "Vitesse de lecture",
    startAria: "Aller au début du programme",
    pauseAria: "Mettre l’aperçu en pause",
    playAria: "Lancer l’aperçu",
    sliderAria: "Chronologie du G-code",
    endAria: "Aller à la fin du programme",
    tickTitle: "{{label}} · Ligne {{line}}",
    tickAria: "Aller à {{label}} à la ligne {{line}}",
  },
  console: {
    region: "Console",
    aria: "Console de la machine",
    clear: "Effacer",
    empty: "Aucun message pour l’instant",
    command: "Commande",
    send: "Envoyer",
    unavailable: "Indisponible.",
    direction: {
      sent: "Envoyé",
      received: "Reçu",
      note: "Note",
    },
  },
  camera: {
    show: "Afficher la caméra",
    enlarge: "Agrandir la caméra",
    show3d: "Afficher la vue 3D",
    none: "Cette machine n’a pas de caméra : la vue 3D reste au centre.",
    zoomIn: "Zoomer la caméra",
    zoomOut: "Dézoomer la caméra",
    zoomInTitle: "Zoom avant",
    zoomOutTitle: "Zoom arrière",
    minimize: "Réduire la caméra",
    minimizeTitle: "Réduire",
  },
  origin: {
    region: "Origine de travail",
    toolOffset: "Décalage d’outil",
  },
  indicator: {
    openTab: "Ouvrir l’onglet Usiner",
  },
  jobPage: {
    region: "Usiner",
    resizeConsole: "Redimensionner la console",
    resizeJobPanel: "Redimensionner le panneau du travail",
    jobPreview: "Aperçu du travail",
    resizeGcodePanel: "Redimensionner le panneau G-code",
  },
  eta: {
    left: "{{time}} restantes",
    toolChangesOne: "+ 1 changement d’outil",
    toolChangesOther: "+ {{count}} changements d’outil",
  },
  timelinePanel: {
    preview: "Aperçu du parcours d’outil",
    live: "Position en direct",
    end: "Fin du travail",
    backToLive: "Revenir à la position en direct",
    backToJob: "Revenir à la position du travail",
    probeGrid_one: "Grille de palpage · {{count}} point",
    probeGrid_other: "Grille de palpage · {{count}} points",
    programEnd: "Fin du programme",
    spindleOff: "Broche arrêtée",
    spindleOn: "Broche en marche (M{{value}})",
    pauseM0: "Pause (M0)",
  },
  listing: {
    title: "G-code",
    aria: "G-code",
    follow: "Suivi",
    runLabel: "G-code à exécuter",
    emptyTitle: "Pas de programme",
    emptyDescription: "Ajoutez une plaque avec des opérations dans Préparer.",
    part: "Partie {{index}} sur {{total}}",
    operation: "Opération",
    lineLabel: "Ligne {{line}} : {{text}}{{note}}",
    changeNote: " ({{label}})",
    changeText: "{{label}} : {{before}} → {{after}}",
    pause: {
      stopBefore: "Arrêt avant l’opération",
      review: "Revue de la carte de hauteur",
      program: "Pause du programme",
    },
    change: {
      "line-number": "Numéro de ligne supprimé",
      case: "Mis en majuscules",
      pause: "Arrêt de programme envoyé en M600",
      "tool-number": "Numéro d’outil ajouté",
      "tool-change-stop": "Arrêt omis après un changement d’outil",
      "spindle-speed": "Vitesse de broche ajoutée",
    },
  },
  tracker: {
    title: "Suivi",
    status: "État",
    misses: "écarts {{count}}",
    statuses: {
      acquiring: "recherche",
      locked: "calé",
      ambiguous: "ambigu",
      "off-plan": "hors programme",
      waiting: "en attente",
      lost: "perdu",
    },
    kinds: {
      rapid: "rapide",
      feed: "avance",
      arc: "arc",
      probe: "palpage",
    },
    touches: {
      surface: "surface",
      "tool-sensor": "palpeur d’outil",
      contact: "contact",
    },
    routine: "routine",
    machine: "machine",
    work: "travail",
    time: "Temps",
    timeHint:
      "Temps du programme et sa durée totale, s ; rythme en s de programme par s",
    move: "Mouvement",
    moveHint: "Numéro du mouvement · type · repère",
    line: "Ligne",
    lineHint:
      "Ligne P: annoncée · ligne attendue par le programme à cet endroit",
    tool: "Outil",
    toolHint: "Outil actif/demandé annoncé · outils attendus à cet endroit",
    feed: "Avance",
    feedHint: "F: annoncée · avance prévue avec le réglage en cours, mm/min",
    residual: "Écart",
    residualHint:
      "Distance entre la pointe annoncée et le programme, mm · repère",
    bias: "Décalage",
    biasHint: "Décalage en position machine / en position de travail, mm",
    scale: "Rythme",
    scaleHint: "Rythme appris des avances / des rapides et des routines",
    touch: "Contact",
    touchHint:
      "Dernier contact par rapport à la fin de sa recherche dans le programme, mm",
    recordingOff:
      'Enregistrement coupé : localStorage "openspindle:dev:tracker-record" = "1"',
    save: "Enregistrer le suivi",
  },
}
