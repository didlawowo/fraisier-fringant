import type { UiResources } from "../en"

export const frGcode: UiResources["gcode"] = {
  absoluteArcCentresReadAsG90: "Centres d’arc absolus, lu comme G90",
  absoluteDistanceModeTheDefaultXYZA:
    "Mode de distances absolues, celui par défaut : X Y Z A sont des positions dans les coordonnées pièce actives. Les centres d’arc (I J K) restent relatifs au début de l’arc.",
  absoluteDistances: "Distances absolues",
  absoluteExtruderMode: "Extrudeur en mode absolu",
  applyLaserOffset: "Appliquer le décalage du laser",
  applyToolLengthOffset: "Appliquer le décalage de longueur d’outil",
  arcCentreAlongX: "Centre d’arc selon X",
  arcCentreAlongY: "Centre d’arc selon Y",
  arcCentreAlongZ: "Centre d’arc selon Z",
  arcRadius: "Rayon d’arc",
  autoBedCleaningOff: "Nettoyage automatique du plateau désactivé",
  autoBedCleaningOn: "Nettoyage automatique du plateau activé",
  autoBedCleaningWhenAProgramCompletesTheBed:
    "Nettoyage automatique du plateau : à la fin d’un programme, le balayage de nettoyage du plateau (M486.1) s’exécute.",
  autoBlowingOff: "Soufflage automatique désactivé",
  autoBlowingOn: "Soufflage automatique activé",
  autoBlowingWhileTheSpindleRunsTheSpindleFan:
    "Soufflage automatique : quand la broche tourne, son ventilateur tourne à S pour cent.",
  backBoring: "Alésage en tirant",
  bedCleaningSweep: "Balayage de nettoyage du plateau",
  beepAlarm: "Signal d’alarme",
  beepJobComplete: "Signal de fin de travail",
  beepToolChange: "Signal de changement d’outil",
  beeperOff: "Signal sonore éteint",
  beeperOn: "Signal sonore allumé",
  boringFeedOut: "Alésage, retour en avance",
  boringManualRetract: "Alésage, retrait manuel",
  boringSpindleStop: "Alésage, broche arrêtée",
  boringWithDwell: "Alésage avec temporisation",
  bossCentre: "Centre de bossage",
  cabinetFanOff: "Ventilateur de l’armoire arrêté",
  cabinetFanOn: "Ventilateur de l’armoire en marche",
  callSubprogram: "Appeler un sous-programme",
  canInputOutputTest: "Test des entrées et sorties CAN",
  cancelCannedCycle: "Annuler le cycle fixe",
  cancelToolLengthOffset: "Annuler le décalage de longueur d’outil",
  checkProbeTriggered: "Vérifier le déclenchement de la sonde",
  checkRackSlotEmpty: "Vérifier l’emplacement vide",
  checkToolInRack: "Vérifier l’outil dans le râtelier",
  checksThatARackSlotIsEmptyOnMachines:
    "Vérifie qu’un emplacement du râtelier est vide sur les machines à changeur d’outils automatique ; avec le changement manuel de la Z1, ne fait rien.",
  checksThatAToolIsInItsRackSlot:
    "Vérifie qu’un outil est dans son emplacement du râtelier sur les machines à changeur d’outils automatique ; avec le changement manuel de la Z1, ne fait rien.",
  clearAlarm: "Effacer l’alarme",
  clearG92Offset: "Effacer le décalage G92",
  clearHeightGrid: "Effacer la grille de hauteurs",
  clearHomedState: "Oublier la prise d’origine",
  clearRoutineState: "Effacer l’étape du cycle",
  clearsTheAlarmHaltStateAfterM112ALimit:
    "Efface l’état d’alarme (arrêt) après M112, une limite, un palpage raté ou une autre erreur ; hors alarme, ne fait rien. La position a pu être perdue : il faut donc refaire la prise d’origine de la machine.",
  clearsTheG92Offset: "Efface le décalage G92.",
  clearsTheG92OffsetLikeG921RatherThan:
    "Efface le décalage G92, comme G92.1, au lieu de le garder pour plus tard.",
  clearsTheHomedStateOfTheAxesNamedOr:
    "Oublie la prise d’origine des axes nommés, ou de tous les axes sans mot ; l’exécution et les cycles qui l’exigent refusent alors jusqu’à une nouvelle prise d’origine.",
  clearsTheProbedHeightGridAndTurnsZHeight:
    "Efface la grille de hauteurs palpée et désactive la compensation de hauteur Z.",
  clockwiseArc: "Arc horaire",
  confirmToolInstalled: "Confirmer l’outil en place",
  confirmsTheNewToolIsInstalledAndEndsThe:
    "Confirme que le nouvel outil est en place et termine l’attente de changement d’outil manuel. Sur les machines à changeur d’outils automatique, libère plutôt l’outil.",
  constantSurfaceSpeed: "Vitesse de coupe constante",
  coolantOff: "Lubrification arrêtée",
  copiesCanNode1sDigitalInputsToItsOutputs:
    "Copie les entrées numériques du nœud CAN 1 vers ses sorties, les maintient 10 s pendant que la machine attend, puis les efface.",
  counterClockwiseArc: "Arc antihoraire",
  cutsAClockwiseArcInTheSelectedPlaneTo:
    "Coupe un arc dans le sens horaire dans le plan choisi jusqu’à X Y Z à l’avance F, centré aux décalages I J K depuis son début ; un changement sur le troisième axe fait une hélice. Les arcs en R (rayon) ne sont pas pris en charge : le centre ne vient que de I, J et K.",
  cutsACounterClockwiseArcInTheSelectedPlane:
    "Coupe un arc dans le sens antihoraire dans le plan choisi jusqu’à X Y Z à l’avance F, centré aux décalages I J K depuis son début ; un changement sur le troisième axe fait une hélice. Les arcs en R (rayon) ne sont pas pris en charge : le centre ne vient que de I, J et K.",
  cutterCompensationLeft: "Compensation de fraise à gauche",
  cutterCompensationOff: "Compensation de fraise désactivée",
  cutterCompensationRight: "Compensation de fraise à droite",
  deleteSavedHeightGrid: "Supprimer la grille de hauteurs enregistrée",
  deleteSavedSettings: "Supprimer les réglages enregistrés",
  disableAllMotors: "Désactiver tous les moteurs",
  disableMotors: "Désactiver les moteurs",
  disableOverrides: "Désactiver les corrections",
  displayMessage: "Afficher un message",
  drillingCycle: "Cycle de perçage",
  drillingWithDwell: "Perçage avec temporisation",
  dwell: "Temporisation",
  dwellTimeOrParameter: "Durée ou paramètre",
  enableMotors: "Activer les moteurs",
  enableOverrides: "Activer les corrections",
  endFileUpload: "Terminer l’envoi d’un fichier",
  endOfProgram: "Fin du programme",
  endsAutoBedCleaning: "Quitte le nettoyage automatique du plateau.",
  endsAutoBlowing: "Quitte le soufflage automatique.",
  endsLaserTestMode: "Termine le mode test du laser.",
  endsTheProgramLikeM2AsTheZ1Runs:
    "Termine le programme comme M2, car la Z1 fonctionne en mode grbl : arrête la broche et revient à G54, aux distances absolues et à une correction d’avance de 100 %. Les lignes suivantes s’exécutent quand même.",
  endsTheProgramStopsTheSpindleM5AndReturns:
    "Termine le programme : arrête la broche (M5) et revient à G54, aux distances absolues et à une correction d’avance de 100 %. Cela n’arrête pas la lecture : les lignes suivantes s’exécutent quand même.",
  endsVacuumModeSwitchingTheExtendOutPortOff:
    "Quitte le mode aspiration, en éteignant la prise d’extension si la broche tourne.",
  entersLaserModeChangesToTheLaserModuleM6:
    "Passe en mode laser : change pour le module laser (M6 T8888), applique son décalage (G92.5) et fait tourner le ventilateur de l’armoire à 40 %. M3 et M5 commandent alors le laser, et S dans G1 à G3 règle sa puissance (0 à 1).",
  entersLaserModeLikeM321ButWithoutTheTool:
    "Passe en mode laser comme M321, mais sans changement d’outil ni décalage du laser.",
  entersTheManualToolChangeWaitBeepsReportsThe:
    "Entre en attente de changement d’outil manuel : émet un signal sonore, signale l’attente et retient un changement d’outil en cours jusqu’à la confirmation de l’outil par M490.2 ou le bouton. Sur les machines à changeur d’outils automatique, serre plutôt l’outil.",
  eraseStoredToolData: "Effacer les données d’outil enregistrées",
  exactPathMode: "Mode trajectoire exacte",
  exactStopMode: "Mode arrêt exact",
  extendOutPortOff: "Prise d’extension éteinte",
  extendOutPortOn: "Prise d’extension allumée",
  fanOff: "Ventilateur arrêté",
  feedPerMinute: "Avance par minute",
  feedPerRevolution: "Avance par tour",
  feedRate: "Avance",
  floodCoolantOn: "Arrosage en marche",
  fromAboveATouchBlockProbesDownAndSets:
    "Depuis le dessus d’un bloc de palpage, palpe vers le bas et règle le Z pièce à H (la hauteur du bloc, 9 par défaut), puis palpe vers -X et -Y et règle X0 et Y0 pièce sur les faces touchées, en tenant compte du diamètre d’outil D (3.175 par défaut).",
  givesG4ItsDwellInSecondsAndOtherCodes:
    "Donne à G4 sa durée en secondes, et à d’autres codes leur paramètre, comme le système de coordonnées que G10 règle.",
  goToAnchor1: "Aller au repère 1",
  goToAnchor2: "Aller au repère 2",
  goToClearancePosition: "Aller à la position de dégagement",
  goToMachinePosition: "Aller à une position machine",
  goToWorkOrigin: "Aller à l’origine pièce",
  goToWorkPosition: "Aller à une position pièce",
  haltsAtOnceStoppingMotionAndTheSpindleM999:
    "S’arrête immédiatement, mouvement et broche compris. M999 efface l’alarme, après quoi il faut refaire la prise d’origine de la machine.",
  haltsWithProbeDeadOrNotSetUnlessThe:
    "S’arrête en alarme avec ’Probe dead or not set’ sauf si la sonde s’est déclenchée dans les 10 dernières secondes, comme lorsqu’on la mesure sur le palpeur d’outil.",
  heaterPidAutotune: "Réglage PID automatique du chauffage",
  highSpeedPeckDrilling: "Perçage à débourrage rapide",
  homeAxes: "Prise d’origine des axes",
  homeOffsetFromPosition: "Décalage d’origine depuis la position",
  homesTheAxesNamedOrWithoutWordsAllAxes:
    "Fait la prise d’origine des axes nommés ou, sans mot, de tous les axes munis de contacts (X Y Z, et A quand l’axe rotatif est actif), Z en premier. X, Y et Z la font à leur extrémité maximale, où les coordonnées machine valent 0 : les positions dans la course sont donc négatives.",
  inLaserModeSetsTheG92OffsetToThe:
    "En mode laser, règle le décalage G92 sur l’écart entre la tête laser et la broche (X 0, Y 0, Z -7 par défaut) ; hors du mode laser, ne fait rien.",
  inchUnits: "Unités en pouces",
  initialiseSdCard: "Initialiser la carte SD",
  insideCornerBackLeft: "Coin intérieur, arrière gauche",
  insideCornerBackRight: "Coin intérieur, arrière droit",
  insideCornerFrontLeft: "Coin intérieur, avant gauche",
  insideCornerFrontRight: "Coin intérieur, avant droit",
  inverseTimeFeed: "Avance en temps inverse",
  laserModeOff: "Mode laser désactivé",
  laserModeOffKeepOffset: "Mode laser désactivé, décalage gardé",
  laserModeOn: "Mode laser activé",
  laserModeOnNoChange: "Mode laser activé, sans changement",
  laserPowerScale: "Échelle de puissance du laser",
  laserTestOff: "Test du laser désactivé",
  laserTestOn: "Test du laser activé",
  leavesLaserModeLikeM322ButKeepsTheG92:
    "Quitte le mode laser comme M322, mais garde le décalage G92.",
  leavesLaserModeOnceQueuedMovesFinishSwitchesThe:
    "Quitte le mode laser une fois les mouvements en file terminés : éteint la sortie laser et efface le décalage G92 (G92.1).",
  letsProgramPlaybackToolMeasuringLeveling3dProbingAnd:
    "Laisse l’exécution de programmes, la mesure d’outil, le relevé de hauteurs, le palpage 3D et le nettoyage du plateau se faire sans prise d’origine, jusqu’à M887 ou un redémarrage ; sa réponse est ’Home Check Enabled’.",
  liftsZToTheClearanceHeightThenMovesTo:
    "Remonte Z à la hauteur de dégagement, puis va à la position de dégagement en coordonnées machine, comme G28.",
  liftsZToTheClearanceHeightThenMovesToV2:
    "Remonte Z à la hauteur de dégagement, puis va à X0 Y0 pièce (et A0, en ramenant d’abord A dans un tour).",
  liftsZToTheClearanceHeightThenMovesToV3:
    "Remonte Z à la hauteur de dégagement, puis va au repère 1 (X -192.4 Y -194.3 machine par défaut).",
  liftsZToTheClearanceHeightThenMovesToV4:
    "Remonte Z à la hauteur de dégagement, puis va au repère 2 (X 88.5, Y 45 depuis le repère 1 par défaut).",
  liftsZToTheClearanceHeightThenMovesToV5:
    "Remonte Z à la hauteur de dégagement, puis va à la position pièce X Y (toutes deux obligatoires) et tourne A au A donné.",
  liftsZToTheClearanceHeightThenMovesToV6:
    "Remonte Z à la hauteur de dégagement, puis va à la position machine X Y (toutes deux obligatoires) et tourne A au A donné.",
  lightOff: "Éclairage éteint",
  lightOn: "Éclairage allumé",
  lineNumber: "Numéro de ligne",
  linearMoveAtFeed: "Déplacement linéaire en avance",
  listSdCardFiles: "Lister les fichiers de la carte SD",
  loadHeightGrid: "Charger la grille de hauteurs",
  loadSavedSettings: "Charger les réglages enregistrés",
  manualToolChangeToTWhichMustBeOn:
    "Changement d’outil manuel vers T, qui doit être dans le même bloc (M6 seul ne fait rien) : arrête la broche, remonte à la hauteur de dégagement, va à la position de changement et émet un signal sonore, attend que l’outil soit confirmé (M490.2 ou le bouton), puis le mesure sur le palpeur d’outil et revient au-dessus de son point de départ. Rien ne se passe quand T est déjà l’outil actif.",
  markAutoLevelingStep: "Marquer le relevé de hauteurs",
  markMarginTraceStep: "Marquer le tracé de la marge",
  markProbingStep: "Marquer le palpage",
  markToolChangeStep: "Marquer le changement d’outil",
  markToolDropStep: "Marquer la dépose de l’outil",
  markToolMeasuringStep: "Marquer la mesure de l’outil",
  measureToolLength: "Mesurer la longueur de l’outil",
  measuresTheActiveToolOnTheToolSetterA:
    "Mesure l’outil actif sur le palpeur d’outil (un contact G38.6 rapide, puis un lent) et applique son décalage de longueur, en remontant d’abord à la hauteur de dégagement puis en revenant au-dessus de son départ. Exige la prise d’origine.",
  millimetreUnits: "Unités en millimètres",
  mistCoolantOn: "Brouillard en marche",
  moveInMachineCoordinates: "Déplacement en coordonnées machine",
  movesAlongXInMmOrInchesAfterG20:
    "Se déplace selon X en mm, ou en pouces après G20 : jusqu’à une position en G90, d’une distance en G91.",
  movesAlongYInMmOrInchesAfterG20:
    "Se déplace selon Y en mm, ou en pouces après G20 : jusqu’à une position en G90, d’une distance en G91.",
  movesAlongZInMmOrInchesAfterG20:
    "Se déplace selon Z en mm, ou en pouces après G20 : jusqu’à une position en G90, d’une distance en G91.",
  movesByTheRelativeXYZGivenAt:
    "Se déplace des X Y Z relatifs donnés à F mm/min jusqu’à ce que la sonde perde le contact, puis renvoie [PRB:x,y,z:1]. S’arrête en alarme si le contact n’est jamais perdu ou s’il n’y en a pas au départ.",
  movesByTheXYZGivenAlwaysRelative:
    "Se déplace des X Y Z donnés (toujours des distances relatives, en mm) à F mm/min jusqu’au contact de la sonde, puis renvoie [PRB:x,y,z:1] en coordonnées machine. S’arrête en alarme si rien n’est touché ou si la sonde touche déjà au départ.",
  movesInAStraightLineAtFeedFIn:
    "Se déplace en ligne droite à l’avance F en mm/min, 1000 tant qu’aucun F n’est donné ; F reste en vigueur. En mode laser, S règle la puissance du laser (0 à 1) pour le mouvement.",
  movesInAStraightLineAtTheRapidRate:
    "Se déplace en ligne droite à la vitesse rapide, 2000 mm/min par défaut, dans la limite de chaque axe. Un F dans un bloc G0 règle la vitesse rapide des G0 suivants, pas l’avance.",
  movesTheG0OrG1OnItsBlockOr:
    "Exécute le G0 ou G1 de son bloc (ou, sans eux, le mode de déplacement actuel) en coordonnées machine, absolues et sans origine pièce ; X, Y et Z machine valent 0 au coin de la prise d’origine et sont négatifs dans la course. D’autres codes G placés après lui dans le bloc, sauf G90 et G91, annulent la suite du bloc.",
  movesZByTheRelativeDistanceGivenAtF:
    "Déplace Z de la distance relative donnée à F mm/min jusqu’au déclenchement du palpeur d’outil, puis renvoie [PRB:x,y,z:1] ; s’arrête en alarme s’il ne se déclenche pas. Les changements d’outil s’en servent pour mesurer la longueur de l’outil.",
  n4thAxisAngle: "Angle du 4e axe",
  notHandledAnSOnTheM3BlockIs:
    "Non pris en charge : un S dans le bloc M3 est pris en tr/min, pas comme une vitesse de coupe.",
  notHandledButFeedsAreAlwaysInUnitsPer:
    "Non pris en charge, mais les avances sont toujours en unités par minute : rien ne change.",
  notHandledButSpindleSpeedsAreAlwaysInRpm:
    "Non pris en charge, mais les vitesses de broche sont toujours en tr/min : rien ne change.",
  notHandledCannedCyclesAreNotAvailableOnThe:
    "Non pris en charge : les cycles fixes ne sont pas disponibles sur la Z1, dont la configuration laisse le module de perçage désactivé ; le bloc ne bouge donc pas. Les blocs suivants avec seulement X et Y se déplacent dans le dernier mode G0 à G3 au lieu de percer.",
  notHandledCannedCyclesAreNotAvailableOnTheV2:
    "Non pris en charge : les cycles fixes ne sont pas disponibles sur la Z1, dont la configuration laisse le module de perçage désactivé ; il n’y a donc rien à annuler et le bloc ne change rien.",
  notHandledCannedCyclesAreNotAvailableOnTheV3:
    "Non pris en charge : les cycles fixes ne sont pas disponibles sur la Z1, dont la configuration laisse le module de perçage désactivé ; le bloc ne change donc rien.",
  notHandledCornersAlwaysBlendByJunctionDeviationM205:
    "Non pris en charge : les angles sont toujours arrondis selon l’écart de jonction (M205), et P et Q sont ignorés.",
  notHandledEachToolsLengthOffsetComesFromMeasuring:
    "Non pris en charge : le décalage de longueur de chaque outil vient de sa mesure sur le palpeur d’outil après un changement, et H est ignoré. Un Z dans le même bloc n’est pas exécuté.",
  notHandledFStaysInUnitsPerMinuteSo:
    "Non pris en charge : F reste en unités par minute, les valeurs F en temps inverse sont donc prises comme des avances.",
  notHandledFStaysInUnitsPerMinuteSoV2:
    "Non pris en charge : F reste en unités par minute, les valeurs F par tour sont donc prises comme des avances par minute.",
  notHandledNoCoolantOrAirOutputIsConfigured:
    "Non pris en charge : aucune sortie de lubrifiant ou d’air n’est configurée sur la Z1, rien ne s’allume donc.",
  notHandledNoCoolantOutputIsConfiguredOnThe:
    "Non pris en charge : aucune sortie de lubrifiant n’est configurée sur la Z1, rien ne s’allume donc.",
  notHandledNoCoolantOutputIsConfiguredOnTheV2:
    "Non pris en charge : aucune sortie de lubrifiant n’est configurée sur la Z1, rien ne change donc.",
  notHandledSoTheProgramDoesNotStopHere:
    "Non pris en charge : le programme ne s’arrête donc pas ici. M600 met en pause un programme en cours.",
  notHandledSoTheProgramDoesNotStopHereV2:
    "Non pris en charge : le programme ne s’arrête donc pas ici.",
  notHandledSoTheSpindleDoesNotStartOnly:
    "Non pris en charge : la broche ne démarre donc pas. Seul M3 la démarre, dans le sens horaire.",
  notHandledSubprogramsAreNotSupportedSoTheBlock:
    "Non pris en charge : les sous-programmes ne sont pas disponibles, le bloc ne fait donc rien.",
  notHandledTheFeedAndSpindleOverridesM220M223:
    "Non pris en charge : les corrections d’avance et de broche (M220, M223) s’appliquent toujours.",
  notHandledTheFeedAndSpindleOverridesM220M223V2:
    "Non pris en charge : les corrections d’avance et de broche (M220, M223) restent en vigueur.",
  notHandledTheToolLengthOffsetMeasuredAtThe:
    "Non pris en charge : le décalage de longueur mesuré au dernier changement d’outil reste en vigueur.",
  notHandledTheZ1AlwaysBlendsCornersByJunction:
    "Non pris en charge : la Z1 arrondit toujours les angles selon l’écart de jonction (M205), le bloc ne change donc rien.",
  notHandledTheZ1HasNoBoringCyclesSo:
    "Non pris en charge : la Z1 n’a pas de cycle d’alésage, le bloc ne bouge donc pas.",
  notHandledTheZ1HasNoCutterRadiusCompensation:
    "Non pris en charge : la Z1 n’a pas de compensation de rayon de fraise, l’outil suit donc toujours le parcours programmé et le bloc ne change rien.",
  notHandledTheZ1HasNoTappingCycleSo:
    "Non pris en charge : la Z1 n’a pas de cycle de taraudage, le bloc ne bouge donc pas.",
  notHandledTheZ1sFansAreSwitchedWithM801:
    "Non pris en charge : les ventilateurs de la Z1 se commandent avec M801, M802, M811 et M812.",
  notHandledThereAreNoSubprogramsToReturnFrom:
    "Non pris en charge : il n’y a pas de sous-programme d’où revenir, le bloc ne fait donc rien.",
  notHandledThereIsNoCutterRadiusCompensationSo:
    "Non pris en charge : il n’y a pas de compensation de rayon de fraise, le parcours est donc coupé comme programmé, sans le décalage que D demande.",
  numbersALineTheZ1SkipsAWholeLine:
    "Numérote une ligne. La Z1 saute toute la ligne qui commence ainsi : les numéros de ligne sont donc retirés avant l’envoi d’un programme.",
  offsetCurrentPosition: "Décaler la position actuelle",
  offsetsAnArcsCentreAlongXFromItsStart:
    "Décale le centre d’un arc selon X depuis son début. Les arcs en G17 et G18 l’utilisent.",
  offsetsAnArcsCentreAlongYFromItsStart:
    "Décale le centre d’un arc selon Y depuis son début. Les arcs en G17 et G19 l’utilisent.",
  offsetsAnArcsCentreAlongZFromItsStart:
    "Décale le centre d’un arc selon Z depuis son début. Les arcs en G18 et G19 l’utilisent.",
  offsetsTheActiveWorkCoordinatesSoTheCurrentPosition:
    "Décale les coordonnées pièce actives pour que la position actuelle se lise comme les X Y Z A B donnés ; G92 seul efface le décalage. Le décalage est perdu au redémarrage.",
  onceQueuedMovesFinishSetsTheSpindleSpeedControllers:
    "Une fois les mouvements en file terminés, règle les termes P, I et D de la régulation de vitesse de broche et les affiche ; les valeurs sont perdues au redémarrage.",
  onceQueuedMovesFinishStartsTheSpindleClockwiseAt:
    "Une fois les mouvements en file terminés, démarre la broche dans le sens horaire à S tr/min (sans S, à la dernière vitesse, 10000 après le démarrage) et, si elle était arrêtée, attend 8 s avant le mouvement suivant. S’arrête en alarme sauf si un outil de coupe T1 à T999 est actif ; un S dans un bloc sans M3 ne change pas la vitesse.",
  onceQueuedMovesFinishStopsTheSpindleAndWaits:
    "Une fois les mouvements en file terminés, arrête la broche et attend 4 s avant le mouvement suivant ; la prise d’extension du mode aspiration et le ventilateur du mode soufflage s’arrêtent avec elle. En mode laser, éteint plutôt le laser.",
  onceQueuedMovesFinishSwitchesOffAllStepperMotors:
    "Une fois les mouvements en file terminés, coupe tous les moteurs pas à pas.",
  onceQueuedMovesFinishSwitchesOffTheMotorsNamed:
    "Une fois les mouvements en file terminés, coupe les moteurs nommés (X Y Z A B), ou tous sans mot.",
  optionalStop: "Arrêt facultatif",
  outsideCornerBackLeft: "Coin extérieur, arrière gauche",
  outsideCornerBackRight: "Coin extérieur, arrière droit",
  outsideCornerFrontLeft: "Coin extérieur, avant gauche",
  outsideCornerFrontRight: "Coin extérieur, avant droit",
  parkAtClearancePosition: "Aller à la position de dégagement",
  parksRatherThanHomesLiftsZToTheClearance:
    "Range la machine, sans prise d’origine : remonte Z à la hauteur de dégagement, puis amène X et Y à la position de dégagement, en coordonnées machine (Z -1, X -11.6, Y -14.6 par défaut). Les mots d’axe du bloc sont ignorés ; G28.2 fait la prise d’origine.",
  pathBlending: "Lissage de trajectoire",
  pauseProgram: "Mettre le programme en pause",
  pausesAPlayingProgramOnceItsQueuedMovesFinish:
    "Met en pause un programme en cours une fois ses mouvements en file terminés, en enregistrant sa position pièce et son état modal, et laisse la broche telle quelle. Ne fait rien quand aucun programme n’est en cours.",
  peckDrilling: "Perçage à débourrage",
  pocketCentre: "Centre de poche",
  powersAllStepperMotorsHoldingTheirPositions:
    "Alimente tous les moteurs pas à pas, qui tiennent leur position.",
  printHeightGrid: "Afficher la grille de hauteurs",
  printsTheActiveToolTheReferenceAndCurrentTool:
    "Affiche l’outil actif, les longueurs d’outil de référence et actuelle et le décalage de longueur d’outil.",
  printsTheCurrentHeightGrid: "Affiche la grille de hauteurs actuelle.",
  printsTheCurrentMotionHomingProbeGridAndTemperature:
    "Affiche les réglages actuels de mouvement, de prise d’origine, de sonde, de grille et de température sous la forme des codes qui les règlent.",
  printsTheToolNumberToolLengthValuesAndG54:
    "Affiche le numéro d’outil, les longueurs d’outil et les valeurs de G54 enregistrés en EEPROM.",
  printsTheToolSetterAndToolRackPositions:
    "Affiche les positions du palpeur d’outil et du râtelier d’outils.",
  probeAwayFromWork: "Palper en s’éloignant",
  probeAwayNoAlarm: "Palper en s’éloignant, sans alarme",
  probeChargerOff: "Chargeur de sonde éteint",
  probeChargerOn: "Chargeur de sonde allumé",
  probeGridAndCompensate: "Palper une grille et compenser",
  probeGridAsG32: "Palper une grille, comme G32",
  probeLaserOff: "Laser de la sonde éteint",
  probeLaserOn: "Laser de la sonde allumé",
  probeLaserOnTimed: "Laser de la sonde allumé, minuté",
  probeToolSetter: "Palper le palpeur d’outil",
  probeTowardNoAlarm: "Palper vers la pièce, sans alarme",
  probeTowardWork: "Palper vers la pièce",
  probesAGridOfIByJPointsAt:
    "Palpe une grille de I par J points (au moins 5 par 5, 15 par défaut) sur X par Y mm depuis la position actuelle, avec la sonde à H au-dessus de la surface, et affiche les écarts de hauteur. La compensation de hauteur reste désactivée.",
  probesARectangularHeightGridAndTurnsOnZ:
    "Palpe une grille de hauteurs rectangulaire et active la compensation de hauteur Z, exactement comme G32.",
  probesARectangularHeightGridAndTurnsOnZV2:
    "Palpe une grille de hauteurs rectangulaire et active la compensation de hauteur Z à partir d’elle : avec R1, la grille part de la position actuelle décalée de X Y, sinon des X Y machine ; A et B sont sa taille, I et J les points de chaque côté (225 points au plus) et H la hauteur de déplacement de la sonde au-dessus du premier contact. En dehors de la grille, Z n’est pas compensé.",
  probesAwayLikeG384MovingByTheRelative:
    "S’éloigne comme G38.4, des X Y Z relatifs donnés jusqu’à ce que la sonde perde le contact, mais sans alarme si le contact n’est pas perdu. S’arrête quand même s’il n’y a pas de contact au départ.",
  probesLikeG382MovingByTheRelativeX:
    "Palpe comme G38.2, des X Y Z relatifs donnés à F mm/min jusqu’au contact de la sonde, mais sans alarme si rien n’est touché. S’arrête quand même si la sonde touche déjà au départ.",
  probesStraightDownAtFMmMin90By:
    "Palpe droit vers le bas à F mm/min (90 par défaut) sur 200 mm au plus et indique la distance parcourue, puis revient au départ. Avec Z, reste au contact et donne à ce point le Z indiqué (par G92) ; R1 palpe vers le haut.",
  probingAndLevelingRoutines: "Cycles de palpage et de relevé de hauteurs",
  programStop: "Arrêt du programme",
  rapidMove: "Déplacement rapide",
  readAsG90AsTheFirmwareIgnoresTheSubcode:
    "Lu comme G90, car le firmware ignore le sous-code : choisit le mode de distances absolues. Les centres d’arc sont toujours relatifs au début de l’arc.",
  readAsG91AsTheFirmwareIgnoresTheSubcode:
    "Lu comme G91, car le firmware ignore le sous-code : fait passer X Y Z en distances relatives, les coordonnées absolues qui suivent sont donc prises comme des distances. Les centres d’arc sont toujours relatifs au début de l’arc.",
  readCanNodeBaudRate: "Lire le débit d’un nœud CAN",
  readCanNodeId: "Lire l’identifiant d’un nœud CAN",
  readCanNodeInputs: "Lire les entrées d’un nœud CAN",
  readCanNodeOutputs: "Lire les sorties d’un nœud CAN",
  readsACanopenNodesBaudRateNSelectsThe:
    "Lit le débit d’un nœud CANopen ; N choisit le nœud.",
  readsACanopenNodesDigitalInputsNSelectsThe:
    "Lit les entrées numériques d’un nœud CANopen ; N choisit le nœud.",
  readsACanopenNodesDigitalOutputsNSelectsThe:
    "Lit les sorties numériques d’un nœud CANopen ; N choisit le nœud.",
  readsACanopenNodesIdNSelectsTheNode:
    "Lit l’identifiant d’un nœud CANopen ; N choisit le nœud, sinon celui configuré.",
  readsXYZArcOffsetsAndFeedsIn:
    "Lit X Y Z, les décalages d’arc et les avances en pouces jusqu’à G21. Les distances de palpage (G38) et les paramètres des cycles du firmware restent en millimètres.",
  readsXYZArcOffsetsAndFeedsInV2:
    "Lit X Y Z, les décalages d’arc et les avances en millimètres, l’unité par défaut.",
  relativeArcCentresReadAsG91: "Centres d’arc relatifs, lu comme G91",
  relativeDistanceModeXYZAAreDistances:
    "Mode de distances relatives : X Y Z A sont des distances depuis la position actuelle. Les mouvements G53 restent absolus, et les distances de palpage G38 sont toujours relatives.",
  relativeDistances: "Distances relatives",
  relativeExtruderMode: "Extrudeur en mode relatif",
  reportCabinetTemperature: "Lire la température de l’armoire",
  reportCanBusStatus: "Lire l’état du bus CAN",
  reportCompensatedPosition: "Lire la position compensée",
  reportFirmwareVersion: "Lire la version du firmware",
  reportHomedState: "Lire l’état de la prise d’origine",
  reportLiveMachinePosition: "Lire la position machine réelle",
  reportLiveWorkPosition: "Lire la position pièce réelle",
  reportMotorPositions: "Lire les positions des moteurs",
  reportPlannedMachinePosition: "Lire la position machine prévue",
  reportPlayProgress: "Lire l’avancement",
  reportSettings: "Afficher les réglages",
  reportSpindleSpeed: "Lire la vitesse de broche",
  reportSpindleTemperature: "Lire la température de broche",
  reportSwitchStates: "Lire l’état des contacts",
  reportWorkPosition: "Lire la position pièce",
  reportsHowManyBytesOfThePlayingProgramHave:
    "Indique combien d’octets du programme en cours ont été lus (SD printing byte n/m), ou qu’aucun n’est en cours.",
  reportsTheCanopenBusStatusWhetherItIsEnabled:
    "Indique l’état du bus CANopen : actif et prêt ou non, son débit, l’identifiant du nœud, son rôle et le nombre de trames.",
  reportsTheCommandedXYZPositionInWork:
    "Indique la position X Y Z commandée en coordonnées pièce (C: X Y Z).",
  reportsTheElectronicsCabinetsTemperatureOnTheZ1It:
    "Indique la température de l’armoire électronique ; sur la Z1, n’allume pas de ventilateur.",
  reportsTheFirmwaresNameVersionBuildDateAndCapabilities:
    "Indique le nom, la version, la date de compilation et les capacités du firmware.",
  reportsTheLastPlannedMachinePositionBeforeHeightCompensation:
    "Indique la dernière position machine prévue, avant compensation de hauteur.",
  reportsTheLastPlannedMachinePositionIncludingHeightCompensation:
    "Indique la dernière position machine prévue, compensation de hauteur comprise.",
  reportsTheLiveXYZAndAB:
    "Indique la position X Y Z (et A B) réelle en coordonnées machine.",
  reportsTheLiveXYZPositionInWork:
    "Indique la position X Y Z réelle en coordonnées pièce, relue sur les moteurs.",
  reportsTheMotorsLivePositionsXYZA:
    "Indique les positions réelles des moteurs (X Y Z A B).",
  reportsTheSpindleMotorsTemperatureAsMTemperature:
    "Indique la température du moteur de broche, sous la forme M:température.",
  reportsTheSpindlesStateMeasuredAndTargetRpmAnd:
    "Indique l’état de la broche, ses vitesses mesurée et demandée en tr/min et sa sortie PWM.",
  reportsTheStatesOfTheHomingSwitchesAndOf:
    "Indique l’état des contacts d’origine et de l’entrée de la sonde.",
  reportsWhetherEachAxisWithAHomingSwitchIs:
    "Indique si la prise d’origine de chaque axe muni d’un contact est faite, sous la forme X:1 Y:1 Z:1 A:0.",
  requireHomingAgain: "Exiger de nouveau la prise d’origine",
  resetSdFile: "Rembobiner le fichier SD",
  restoreModalState: "Rétablir l’état modal",
  restoresTheFeedAndRapidRatesDistanceModeUnits:
    "Rétablit l’avance et la vitesse rapide, le mode de distance, les unités et le système de coordonnées pièce enregistrés par M120.",
  resumeProgram: "Reprendre le programme",
  resumesAProgramPausedByM600MovesStraightBack:
    "Reprend un programme mis en pause par M600 : revient tout droit à la position pièce enregistrée avec G1 à 1000 mm/min, rétablit l’état modal et continue.",
  retractToInitialZ: "Retrait au Z initial",
  retractToRPlane: "Retrait au plan R",
  returnFromSubprogram: "Retour de sous-programme",
  runConsoleCommand: "Exécuter une commande de console",
  runsTheElectronicsCabinetFanAtSPercent30:
    "Fait tourner le ventilateur de l’armoire électronique à S pour cent (30 sans S) tout de suite, sans attendre les mouvements en file. Sa régulation de température le commande aussi.",
  runsTheFirmwaresProbingFromThePathOriginX:
    "Lance le palpage du firmware depuis l’origine de parcours X Y en coordonnées pièce, en passant d’abord à la sonde (T0) si un autre outil est en place : C D tracent la marge jusqu’à ce coin, O F palpent Z à ce décalage de X Y et y règlent le Z0 pièce (O sans F palpe plutôt l’axe rotatif), et A B I J H relèvent une grille de ces taille, points et hauteur. P revient ensuite au-dessus de X Y à la hauteur de dégagement.",
  runsTheRestOfTheBlockAsAConsole:
    "Exécute la suite du bloc comme une commande de console, en minuscules (M1000 VERSION exécute version).",
  runsTheSpindleFanAtSPercent50Without:
    "Fait tourner le ventilateur de broche à S pour cent (50 sans S) tout de suite, sans attendre les mouvements en file. La régulation de température de la broche le commande aussi.",
  sameAsM370ClearsTheProbedHeightGridAnd:
    "Comme M370 : efface la grille de hauteurs palpée et désactive la compensation de hauteur Z.",
  sameAsM493TakesTheLastProbeTouchAs:
    "Comme M493 : prend le dernier contact comme longueur mesurée de l’outil actif et règle le décalage de longueur par rapport à l’outil de référence, enregistré en EEPROM.",
  sameAsM496LiftsZToTheClearanceHeight:
    "Comme M496 : remonte Z à la hauteur de dégagement, puis va à la position de dégagement en coordonnées machine.",
  saveHeightGrid: "Enregistrer la grille de hauteurs",
  saveModalState: "Enregistrer l’état modal",
  saveSettings: "Enregistrer les réglages",
  saveSettingsToFile: "Enregistrer les réglages dans un fichier",
  savesTheFeedAndRapidRatesDistanceModeUnits:
    "Enregistre l’avance et la vitesse rapide, le mode de distance, les unités et le système de coordonnées pièce, que M121 rétablit.",
  scalesTheLaserPowerToSPercentWithoutS:
    "Met la puissance du laser à S pour cent ; sans S, indique l’échelle.",
  scalesTheSpeedOfEveryMovePlannedAfterIt:
    "Met à S pour cent (10 à 1000) la vitesse de tous les mouvements prévus ensuite, rapides compris ; sans S, indique la correction. M2 et M30 la remettent à 100.",
  scalesTheSpindleSpeedToSPercent50To:
    "Met la vitesse de broche à S pour cent (50 à 200).",
  scanBedHeights: "Relever les hauteurs du plateau",
  selectAndPlaySdFile: "Choisir et lancer un fichier SD",
  selectSdFile: "Choisir un fichier SD",
  selectsTheToolThatM6ChangesTo: "Choisit l’outil auquel M6 passe.",
  selectsTheXyPlaneForArcsTheDefaultCentres:
    "Choisit le plan XY pour les arcs, celui par défaut : les centres viennent de I et J, et G2 tourne dans le sens horaire vu depuis +Z.",
  selectsTheXzPlaneForArcsWhichThenTake:
    "Choisit le plan XZ pour les arcs, dont le centre vient alors de I et K. G2 tourne dans le sens horaire vu depuis +Y.",
  selectsTheYzPlaneForArcsWhichThenTake:
    "Choisit le plan YZ pour les arcs, dont le centre vient alors de J et K. G2 tourne dans le sens horaire vu depuis +X.",
  selectsWorkCoordinateSystem1TheDefaultAndThe:
    "Choisit le système de coordonnées pièce 1, celui par défaut et celui auquel M2 et M30 reviennent. Ses valeurs sont gardées après un redémarrage.",
  selectsWorkCoordinateSystem2G10P2ItsOffsets:
    "Choisit le système de coordonnées pièce 2 (G10 P2). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem3G10P3ItsOffsets:
    "Choisit le système de coordonnées pièce 3 (G10 P3). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem4G10P4ItsOffsets:
    "Choisit le système de coordonnées pièce 4 (G10 P4). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem5G10P5ItsOffsets:
    "Choisit le système de coordonnées pièce 5 (G10 P5). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem6G10P6ItsOffsets:
    "Choisit le système de coordonnées pièce 6 (G10 P6). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem7G10P7ItsOffsets:
    "Choisit le système de coordonnées pièce 7 (G10 P7). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem8G10P8ItsOffsets:
    "Choisit le système de coordonnées pièce 8 (G10 P8). Ses valeurs sont perdues au redémarrage.",
  selectsWorkCoordinateSystem9G10P9ItsOffsets:
    "Choisit le système de coordonnées pièce 9 (G10 P9). Ses valeurs sont perdues au redémarrage.",
  sendCanFrame: "Envoyer une trame CAN",
  sendsARawCanFrameXTheIdentifierL:
    "Envoie une trame CAN brute : X l’identifiant, L la longueur (8 au plus) et A à H les octets de données.",
  serviceCheckOfTheToolChangeMotorDrivesIt:
    "Contrôle d’entretien du moteur de changement d’outil : le fait tourner jusqu’au déclenchement de son capteur, puis revenir en partie. Sur les machines à changeur d’outils automatique, fait plutôt la prise d’origine de la pince.",
  setAcceleration: "Régler l’accélération",
  setActiveTool: "Définir l’outil actif",
  setActuatorPositions: "Définir les positions des moteurs",
  setCanNodeBaudRate: "Régler le débit d’un nœud CAN",
  setCanNodeId: "Régler l’identifiant d’un nœud CAN",
  setCanNodeOutputs: "Régler les sorties d’un nœud CAN",
  setEndstopTrims: "Régler les corrections de fin de course",
  setG92OffsetDirectly: "Régler directement le décalage G92",
  setHomeOffsets: "Régler les décalages d’origine",
  setJunctionDeviation: "Régler l’écart de jonction",
  setMachinePosition: "Définir la position machine",
  setMaximumAxisSpeeds: "Régler les vitesses maximales des axes",
  setMaximumMotorRates: "Régler les vitesses maximales des moteurs",
  setMoveSegmentation: "Régler la découpe des mouvements",
  setPositionAsHomed: "Définir la position comme origine faite",
  setProbeOffsets: "Régler les décalages de la sonde",
  setProbeParameters: "Régler les paramètres de la sonde",
  setSpindlePid: "Régler le PID de la broche",
  setStepsPerMm: "Régler les pas par mm",
  setWorkOffsets: "Régler les origines pièce",
  setsACanopenNodesBaudRateToXGiven:
    "Règle le débit d’un nœud CANopen à X, donné en bits par seconde ou par un code ; N choisit le nœud.",
  setsACanopenNodesDigitalOutputsToTheBit:
    "Règle les sorties numériques d’un nœud CANopen au masque de bits X ; N choisit le nœud.",
  setsACanopenNodesIdToX1To:
    "Règle l’identifiant d’un nœud CANopen à X (1 à 127), appliqué après une remise sous tension de l’appareil ; N choisit le nœud.",
  setsEachMotorsMaximumRateInMmSDegrees:
    "Règle la vitesse maximale de chaque moteur en mm/s (degrés par seconde pour A) ; sans mot, les affiche. Les valeurs sont perdues au redémarrage.",
  setsEndstopTrimsOnDeltaAndScaraMachinesThe:
    "Règle les corrections de fin de course sur les machines delta et SCARA ; la Z1 est cartésienne, rien ne change donc.",
  setsHomeOffsetsForXYZAAdded:
    "Règle les décalages d’origine de X Y Z A, ajoutés à la valeur de chaque axe après la prise d’origine ; ils s’appliquent à la prise d’origine suivante.",
  setsHowMovesAreCutIntoSegmentsSSegments:
    "Règle la façon dont les mouvements sont découpés en segments : S segments par seconde, ou U millimètres par segment (5 par défaut). Les valeurs sont perdues au redémarrage.",
  setsOrShowsTheThermistorSettingsOfTheTemperature:
    "Règle ou affiche les réglages de la thermistance du capteur que S choisit : B la valeur bêta, R et X une résistance et sa température, I J K les coefficients de Steinhart-Hart, P une table prédéfinie. Les valeurs sont perdues au redémarrage.",
  setsTheAccelerationInMmSSForAll:
    "Règle l’accélération en mm/s² : S pour tous les mouvements, X Y Z A B pour chaque axe. Les valeurs sont perdues au redémarrage.",
  setsTheActiveToolNumberToTWithoutChanging:
    "Règle le numéro d’outil actif à T sans changer d’outil, enregistré en EEPROM ; T-1 veut dire aucun outil. T9999 allume aussi le laser de la sonde, tout autre outil l’éteint.",
  setsTheCorneringJunctionDeviationXASeparateOne:
    "Règle l’écart de jonction dans les angles (X), un autre pour les mouvements en Z seul (Z) et la vitesse minimale du planificateur en mm/s (S).",
  setsTheExtruderDistanceModeToAbsoluteTheZ1:
    "Met la distance de l’extrudeur en mode absolu ; la Z1 n’a pas d’extrudeur, rien ne change donc.",
  setsTheExtruderDistanceModeToRelativeTheZ1:
    "Met la distance de l’extrudeur en mode relatif ; la Z1 n’a pas d’extrudeur, rien ne change donc.",
  setsTheFeedRateOfG1G2AndG3:
    "Règle l’avance des mouvements G1, G2 et G3 en mm/min, ou en pouces/min après G20. Elle reste en vigueur jusqu’à un autre F.",
  setsTheG92OffsetToTheXYZ:
    "Règle le décalage G92 aux X Y Z A B donnés, au lieu de partir de la position actuelle.",
  setsTheHomeOffsetsSoTheCurrentPositionReads:
    "Règle les décalages d’origine pour que la position actuelle se lise comme les X Y Z donnés, appliqués à la prise d’origine suivante ; la prise d’origine de chaque axe doit d’abord être faite.",
  setsTheMachinePositionOfTheXYZ:
    "Définit la position machine des X Y Z (et A) donnés sans bouger ni marquer la prise d’origine comme faite. Pour A, S ramène la valeur dans un tour, et R tourne A dans la limite d’un tour jusqu’à l’angle pièce donné.",
  setsTheMaximumXYAndZSpeedsIn:
    "Règle les vitesses maximales de X, Y et Z en mm/s, S limitant la vitesse combinée ; sans mot, les affiche. Les valeurs sont perdues au redémarrage.",
  setsTheMotorPositionsOfTheXYZ:
    "Définit les positions des moteurs des X Y Z donnés sans bouger et marque la prise d’origine de ces axes comme faite ; sur la Z1, cela équivaut à G28.3 pour X, Y et Z.",
  setsTheProbesSlowSFastKAndReturn:
    "Règle les avances lente (S), rapide (K) et de retour (R) de la sonde en mm/s, sa course maximale Z, la hauteur de palpage H, la temporisation D avant palpage en secondes et la protection Q contre un déclenchement inattendu (0 ou 1) ; I inverse l’entrée de la sonde. Les valeurs sont perdues au redémarrage.",
  setsTheProbesXYZOffsetFromThe:
    "Règle l’écart X Y Z entre la sonde et la broche, dont le palpage en grille tient compte ; les valeurs sont perdues au redémarrage.",
  setsTheSpindleSpeedInRpmOnItsOwn:
    "Règle la vitesse de broche en tr/min, seul ou avec M3. À côté d’autres codes, c’est leur valeur, comme le pourcentage de M220 ou le rapport cyclique de M851.",
  setsTheStepsPerMmForXYZ:
    "Règle les pas par mm de X Y Z (par degré pour A) et les affiche ; les valeurs sont perdues au redémarrage.",
  setsTheXYZAGivenAllTo:
    "Définit les X Y Z A donnés (tous à 0 sans mot) comme position machine actuelle, sans bouger, et marque la prise d’origine de ces axes comme faite.",
  setsWorkOffsetsL2ToTheXYZ:
    "Règle les origines pièce : L2 aux X Y Z A B donnés, L20 pour que la position actuelle se lise ainsi, pour P1 à P9 (G54 à G59.3) ou P0 (le système actif) ; les autres valeurs de L ne font rien. Régler Z fait aussi de l’outil actuel la référence des longueurs d’outil, et seules les valeurs de G54 sont gardées après un redémarrage.",
  showRackPositions: "Afficher les positions du râtelier",
  showStoredToolData: "Afficher les données d’outil enregistrées",
  showToolOffsets: "Afficher les décalages d’outil",
  singleZProbe: "Palpage Z simple",
  skipHomingCheck: "Ne plus vérifier la prise d’origine",
  softLimitsOnOrOff: "Activer ou désactiver les limites logicielles",
  soundsTheBeepersAlarmSignalTwoLongerBeeps:
    "Émet le signal sonore d’alarme, deux sons plus longs.",
  soundsTheBeepersJobCompleteSignalTwoShortBeeps:
    "Émet le signal sonore de fin de travail, deux sons courts.",
  soundsTheBeepersToolChangeSignalThreeShortBeeps:
    "Émet le signal sonore de changement d’outil, trois sons courts.",
  spindleFanOff: "Ventilateur de broche arrêté",
  spindleFanOn: "Ventilateur de broche en marche",
  spindleOff: "Broche arrêtée",
  spindleOn: "Broche en marche",
  spindleOnCounterClockwise: "Broche en sens antihoraire",
  spindleSpeedInRpm: "Vitesse de broche en tr/min",
  spindleSpeedOrValue: "Vitesse de broche ou valeur",
  spindleSpeedOverride: "Correction de vitesse de broche",
  startFileUpload: "Commencer l’envoi d’un fichier",
  startSdFile: "Lancer un fichier SD",
  startsLaserTestModeInLaserModeTheLaser:
    "Démarre le mode test du laser : en mode laser, le laser tire à sa puissance de test (1 %) jusqu’à M324.",
  staticRemovalOff: "Antistatique désactivé",
  staticRemovalOn: "Antistatique activé",
  stopPidAutotune: "Arrêter le réglage PID",
  stopReadingProgram: "Arrêter de lire le programme",
  stopsAnM303AutotuneWhichHasNothingToTune:
    "Arrête un réglage automatique M303, qui n’a rien à régler sur la Z1.",
  stopsThePlayingProgramFromReadingFurtherLinesWithout:
    "Empêche le programme en cours de lire d’autres lignes, sans enregistrer son état. Ni M24 ni M601 ne le reprennent.",
  storeParkPosition: "Enregistrer la position de repos",
  storesTheCurrentXAndYOrTheX:
    "Enregistre les X et Y actuels (ou les X Y donnés) comme position de repos, mais rien ne s’en sert : G28 va toujours à la position de dégagement.",
  switchesTheBeeperOffAtOnceWithoutWaitingFor:
    "Éteint le signal sonore tout de suite, sans attendre les mouvements en file.",
  switchesTheBeeperOnAtOnceWithoutWaitingFor:
    "Allume le signal sonore tout de suite, sans attendre les mouvements en file, jusqu’à M862.",
  switchesTheElectronicsCabinetFanOffAtOnceWithout:
    "Arrête le ventilateur de l’armoire électronique tout de suite, sans attendre les mouvements en file ; sa régulation de température peut le rallumer.",
  switchesTheExtendOutPortExternalExtractorOffAt:
    "Éteint la prise d’extension (aspirateur externe) tout de suite, sans attendre les mouvements en file.",
  switchesTheExtendOutPortExtractorOnAndSweeps:
    "Allume la prise d’extension (aspirateur) et balaye le plateau en coordonnées machine à la hauteur actuelle, en lignes espacées de T mm (40 par défaut), N passages (1 par défaut), puis l’éteint. Exige la prise d’origine.",
  switchesTheExtendOutPortWhichDrivesTheExternal:
    "Allume la prise d’extension, qui commande l’aspirateur externe, à S pour cent (98 sans S) tout de suite, sans attendre les mouvements en file.",
  switchesTheProbeLaserTheToolSensorOutputOff:
    "Éteint le laser de la sonde (la sortie du capteur d’outil).",
  switchesTheProbeLaserTheToolSensorOutputOn:
    "Allume le laser de la sonde (la sortie du capteur d’outil) ; il s’éteint après 300 s, ou plus tôt dès qu’un outil autre que T0 est actif.",
  switchesTheProbeLaserTheToolSensorOutputOnV2:
    "Allume le laser de la sonde (la sortie du capteur d’outil) jusqu’à M494.2.",
  switchesTheSpindleFanOffAtOnceWithoutWaiting:
    "Arrête le ventilateur de broche tout de suite, sans attendre les mouvements en file ; sa régulation de température peut le rallumer.",
  switchesTheToolSensorOutputOffAtOnceWithout:
    "Éteint la sortie du capteur d’outil tout de suite, sans attendre les mouvements en file.",
  switchesTheToolSensorOutputOnAtOnceWithout:
    "Allume la sortie du capteur d’outil tout de suite, sans attendre les mouvements en file ; le laser de la sonde (M494) utilise cette sortie.",
  switchesTheWirelessProbeChargerOutputOffAtOnce:
    "Éteint la sortie du chargeur de la sonde sans fil tout de suite, sans attendre les mouvements en file.",
  switchesTheWirelessProbeChargerOutputOnAtOnce:
    "Allume la sortie du chargeur de la sonde sans fil tout de suite, sans attendre les mouvements en file ; elle est allumée au démarrage.",
  switchesTheWorkLightOffAtOnceWithoutWaiting:
    "Éteint l’éclairage de travail tout de suite, sans attendre les mouvements en file.",
  switchesTheWorkLightOnAtOnceWithoutWaiting:
    "Allume l’éclairage de travail tout de suite, sans attendre les mouvements en file.",
  takesTheLastProbeTouchAsTheActiveTools:
    "Prend le dernier contact comme longueur mesurée de l’outil actif et règle le décalage de longueur par rapport à l’outil de référence, enregistré en EEPROM ; les changements d’outil l’exécutent après la mesure.",
  tappingCycle: "Cycle de taraudage",
  temperatureSensorSettings: "Réglages du capteur de température",
  toolChangerServiceCheck: "Contrôle du changeur d’outils",
  toolLengthOffset: "Décalage de longueur d’outil",
  toolNumber: "Numéro d’outil",
  toolSensorOff: "Capteur d’outil éteint",
  toolSensorOn: "Capteur d’outil allumé",
  touchBlockXyzProbing: "Palpage XYZ sur bloc",
  turnsStaticElectricityRemovalOffTheLaserModulesOutput:
    "Désactive l’élimination de l’électricité statique ; la sortie du module laser s’éteint sauf si le mode laser est actif.",
  turnsStaticElectricityRemovalOnSwitchingTheLaserModules:
    "Active l’élimination de l’électricité statique, en allumant la sortie d’alimentation du module laser.",
  turnsThe4thAxisModuleToAnAngleIn:
    "Tourne le module 4e axe à un angle en degrés, absolu ou relatif selon G90 et G91.",
  turnsTheHomingRequirementBackOnAfterM888Its:
    "Rétablit l’obligation de prise d’origine après M888 ; sa réponse est ’Home Check Disabled’.",
  turnsTheSoftLimitsOnS1OrOffS0:
    "Active (S1) ou désactive (S0) les limites logicielles ; sans S, indique leur état. La configuration de la Z1 les laisse désactivées au démarrage.",
  vacuumModeOff: "Mode aspiration désactivé",
  vacuumModeOn: "Mode aspiration activé",
  vacuumModeTheExtendOutPortExternalExtractorRuns:
    "Mode aspiration : la prise d’extension (aspirateur externe) fonctionne quand la broche tourne, et s’allume tout de suite si elle tourne déjà.",
  waitForMoves: "Attendre les mouvements",
  waitForToolChange: "Attendre le changement d’outil",
  waitsForQueuedMovesThenClearsTheRoutineState:
    "Attend la fin des mouvements en file, puis efface l’étape de cycle affichée dans l’état. Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheAutoLeveling:
    "Attend la fin des mouvements en file, puis affiche l’étape de relevé automatique des hauteurs dans l’état (A:6) ; le relevé de M495 l’envoie. Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheMarginTrace:
    "Attend la fin des mouvements en file, puis affiche l’étape de tracé de la marge dans l’état (A:4) ; le tracé de marge de M495 l’envoie. Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheProbingStep:
    "Attend la fin des mouvements en file, puis affiche l’étape de palpage dans l’état (A:5) ; la sonde Z et le palpage 3D l’envoient. Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheToolDrop:
    "Attend la fin des mouvements en file, puis affiche l’étape de dépose de l’outil dans l’état (A:1). Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheToolMeasuring:
    "Attend la fin des mouvements en file, puis affiche l’étape de mesure de l’outil dans l’état (A:3) ; la mesure de l’outil l’envoie. Rien ne bouge.",
  waitsForQueuedMovesThenShowsTheToolPick:
    "Attend la fin des mouvements en file, puis affiche l’étape de prise ou de changement d’outil dans l’état (A:2) ; les changements d’outil l’envoient. Rien ne bouge.",
  waitsForQueuedMovesToFinishThenPausesFor:
    "Attend la fin des mouvements en file, puis fait une pause de P secondes (décimales permises) plus S secondes entières. P est en secondes, pas en millisecondes.",
  waitsUntilEveryQueuedMoveHasFinishedBeforeThe:
    "Attend que tous les mouvements en file soient terminés avant d’exécuter le bloc suivant.",
  withThe3dProbeAboveABossTouchesThe:
    "La sonde 3D au-dessus d’un bossage, touche deux fois le dessus et règle le Z0 pièce, puis descend de Z à côté de chaque face, à X et Y du départ, et règle X0 Y0 pièce au centre du bossage. Exige la prise d’origine.",
  withThe3dProbeAboveThePartNearIts:
    "La sonde 3D au-dessus de la pièce près de son coin arrière gauche, touche deux fois le dessus et règle le Z0 pièce, puis descend de Z à côté des faces gauche et arrière, touche chacune deux fois et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. X et Y sont les distances d’écart depuis le départ (par défaut D2 X20 Y20 Z2) ; exige la prise d’origine.",
  withThe3dProbeAboveThePartNearItsV2:
    "La sonde 3D au-dessus de la pièce près de son coin arrière droit, touche deux fois le dessus et règle le Z0 pièce, puis descend de Z à côté des faces droite et arrière, touche chacune deux fois et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. X et Y sont les distances d’écart depuis le départ (par défaut D2 X20 Y20 Z2) ; exige la prise d’origine.",
  withThe3dProbeAboveThePartNearItsV3:
    "La sonde 3D au-dessus de la pièce près de son coin avant droit, touche deux fois le dessus et règle le Z0 pièce, puis descend de Z à côté des faces droite et avant, touche chacune deux fois et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. X et Y sont les distances d’écart depuis le départ (par défaut D2 X20 Y20 Z2) ; exige la prise d’origine.",
  withThe3dProbeAboveThePartNearItsV4:
    "La sonde 3D au-dessus de la pièce près de son coin avant gauche, touche deux fois le dessus et règle le Z0 pièce, puis descend de Z à côté des faces gauche et avant, touche chacune deux fois et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. X et Y sont les distances d’écart depuis le départ (par défaut D2 X20 Y20 Z2) ; exige la prise d’origine.",
  withThe3dProbeAboveTheTopBesideA:
    "La sonde 3D au-dessus du dessus, à côté du coin arrière gauche d’une poche, touche deux fois le dessus et règle le Z0 pièce, puis rentre de X et Y, descend de Z, touche deux fois chacune des parois gauche et arrière et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. Valeurs par défaut D2 X20 Y20 Z2 ; exige la prise d’origine.",
  withThe3dProbeAboveTheTopBesideAV2:
    "La sonde 3D au-dessus du dessus, à côté du coin arrière droit d’une poche, touche deux fois le dessus et règle le Z0 pièce, puis rentre de X et Y, descend de Z, touche deux fois chacune des parois droite et arrière et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. Valeurs par défaut D2 X20 Y20 Z2 ; exige la prise d’origine.",
  withThe3dProbeAboveTheTopBesideAV3:
    "La sonde 3D au-dessus du dessus, à côté du coin avant droit d’une poche, touche deux fois le dessus et règle le Z0 pièce, puis rentre de X et Y, descend de Z, touche deux fois chacune des parois droite et avant et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. Valeurs par défaut D2 X20 Y20 Z2 ; exige la prise d’origine.",
  withThe3dProbeAboveTheTopBesideAV4:
    "La sonde 3D au-dessus du dessus, à côté du coin avant gauche d’une poche, touche deux fois le dessus et règle le Z0 pièce, puis rentre de X et Y, descend de Z, touche deux fois chacune des parois gauche et avant et règle X0 Y0 pièce au coin, en tenant compte du diamètre de bille D. Valeurs par défaut D2 X20 Y20 Z2 ; exige la prise d’origine.",
  withThe3dProbeInsideAPocketAtProbing:
    "La sonde 3D dans une poche à la profondeur de palpage, touche les deux parois X et les deux parois Y, en cherchant jusqu’à X et Y de chaque côté, et règle X0 Y0 pièce au centre, où elle reste. Ne touche pas le dessus et ne règle pas Z ; exige la prise d’origine.",
  workCoordinates1: "Coordonnées pièce 1",
  workCoordinates2: "Coordonnées pièce 2",
  workCoordinates3: "Coordonnées pièce 3",
  workCoordinates4: "Coordonnées pièce 4",
  workCoordinates5: "Coordonnées pièce 5",
  workCoordinates6: "Coordonnées pièce 6",
  workCoordinates7: "Coordonnées pièce 7",
  workCoordinates8: "Coordonnées pièce 8",
  workCoordinates9: "Coordonnées pièce 9",
  wouldAutotuneAHeatersPidLoopForTemperatureSensor:
    "Réglerait la boucle PID du chauffage du capteur de température E, mais les capteurs de la Z1 n’ont pas de chauffage : indique donc seulement l’état jusqu’à M304.",
  wouldDeleteTheSavedHeightGridFileButThe:
    "Supprimerait le fichier de grille de hauteurs enregistré, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : il n’y en a donc pas.",
  wouldDeleteTheSdCardsConfigOverrideFileBut:
    "Supprimerait le fichier config-override de la carte SD, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : il n’y a donc rien à supprimer.",
  wouldEndAnM28UploadWhichCannotStartOn:
    "Terminerait un envoi M28, qui ne peut pas commencer sur la Z1 : ne fait donc rien.",
  wouldGiveAnArcByItsRadiusButThe:
    "Donnerait un arc par son rayon, mais la Z1 ne prend le centre d’un arc que de I, J et K : un arc donné par R seul n’a donc pas de centre.",
  wouldInitialiseTheSdCardButThatIsCompiled:
    "Initialiserait la carte SD, mais cette fonction est absente du firmware de la Z1 : rien ne se passe donc.",
  wouldListTheSdCardsFilesButTheZ1:
    "Listerait les fichiers de la carte SD, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : la liste est donc vide.",
  wouldLoadASavedHeightGridButTheZ1s:
    "Chargerait une grille de hauteurs enregistrée, mais le mode de grille à deux coins de la Z1 le refuse avec une erreur.",
  wouldLoadSettingsFromTheSdCardsConfigOverride:
    "Chargerait les réglages du fichier config-override de la carte SD, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : signale donc que le fichier est introuvable.",
  wouldOpenAFileOnTheSdCardFor:
    "Ouvrirait un fichier de la carte SD à exécuter, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : il répond donc ’file.open failed’.",
  wouldOpenAndPlayAFileOnTheSd:
    "Ouvrirait et lancerait un fichier de la carte SD, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : il répond donc ’file.open failed’.",
  wouldRewindTheFileSelectedWithM23WithNone:
    "Rembobinerait le fichier choisi avec M23 ; sans fichier ouvert, répond ’No file loaded’.",
  wouldSaveTheCurrentSettingsToANamedConfig:
    "Enregistrerait les réglages actuels dans un fichier config-override nommé, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : rien n’est donc enregistré.",
  wouldSaveTheCurrentSettingsToTheSdCards:
    "Enregistrerait les réglages actuels dans le fichier config-override de la carte SD ; répond ’Settings Stored’, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : rien n’est donc enregistré.",
  wouldSaveTheHeightGridToTheSdCard:
    "Enregistrerait la grille de hauteurs sur la carte SD, mais le mode de grille à deux coins de la Z1 le refuse avec une erreur.",
  wouldShowItsTextOnADisplayPanelWhich:
    "Afficherait son texte sur un écran, que le firmware de la Z1 n’a pas : répond donc seulement ok.",
  wouldStartTheFileSelectedWithM23AsNone:
    "Lancerait le fichier choisi avec M23 ; comme aucun ne peut s’ouvrir sur la Z1, rien ne démarre.",
  wouldWriteTheFollowingLinesToAFileOn:
    "Écrirait les lignes suivantes dans un fichier de la carte SD, mais le firmware de la Z1 n’a pas de système de fichiers sur carte SD : il répond donc ’open failed’ et les lignes s’exécutent normalement.",
  xPosition: "Position X",
  xyPlane: "Plan XY",
  xzPlane: "Plan XZ",
  yPosition: "Position Y",
  yzPlane: "Plan YZ",
  zPosition: "Position Z",
  zeroesTheToolNumberToolLengthValuesAndG54:
    "Remet à zéro le numéro d’outil, les longueurs d’outil et les valeurs de G54 enregistrés en EEPROM.",
}
