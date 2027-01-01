import type { UiResources } from "../en"

export const frMessages: UiResources["messages"] = {
  contourOrder:
    "{{p0}} : passe le contour intérieur avant le contour extérieur.",
  aBedSetupEnablesAtMostFixtures:
    "Une configuration du plateau active au plus {{p0}} montages.",
  aCentralDirectoryRecordHasTheWrongSignature:
    "un enregistrement du répertoire central a une mauvaise signature",
  aCommandGoesToAMachineThatReportsThe:
    "Une commande s’adresse à une machine qui communique l’état dont la commande a besoin.",
  aCommandIsAtMost256Characters: "Une commande a au plus 256 caractères.",
  aCommandsValuesStayWithinTheRangesTheMachines:
    "Les valeurs d’une commande restent dans les plages que les commandes manuelles de la machine acceptent.",
  aCornerLiesTowardsNoQuadrant: "Un coin n’est orienté vers aucun quadrant.",
  aCornerOrPocketRoutineLeavesTheProbeOver:
    "Un palpage de coin ou de poche laisse la sonde au-dessus de ce qu’il a trouvé, où descendre peut la casser.",
  aCutOutDisappearsWhenTheStockIsResized:
    "Une découpe disparaît lorsque la taille de la matière change.",
  aDeviceConnectionIsAlreadyInProgress:
    "Une connexion à une machine est déjà en cours.",
  aFile: "un fichier",
  aFileDialogIsAlreadyOpen: "Une fenêtre de choix de fichier est déjà ouverte.",
  aFileNameRunsPastTheEndOfThe: "un nom de fichier dépasse la fin du fichier",
  aFusionConnectionAttemptIsAlreadyInProgress:
    "Une connexion à Fusion est déjà en cours.",
  aFusionPresetMustBeAnObject: "Un préréglage Fusion doit être un objet.",
  aFusionProgramRequestIsAlreadyInProgress:
    "Une demande de programme Fusion est déjà en cours.",
  aGlbMeshNeedsTrianglesAndANormalPer:
    "Un maillage GLB a besoin de triangles et d’une normale par sommet.",
  aGlbNeedsAtLeastOnePart: "Un fichier GLB a besoin d’au moins une pièce.",
  aGridIsCheckedAgainstTheStockWhichNeeds:
    "Une grille est comparée à la matière, dont la taille est nécessaire.",
  aGridLargerThanTheStockProbesBesideIt:
    "Une grille plus grande que la matière palpe à côté, là où il n’y a rien à mesurer.",
  aGridPlacedFromTheMachinesFactoryDefaultAnchor:
    "Une grille placée depuis les positions d’usine des repères tombe là où les vrais repères de la machine diffèrent.",
  aHaltedMachineSaysWhyAsItsKitNames:
    "Une machine arrêtée dit pourquoi, selon le nom que son kit donne au code signalé, et ce qui efface l’alarme.",
  aHeaderRunsPastTheEndOfTheFile: "un en-tête dépasse la fin du fichier",
  aHeightMapIsFiledUnderAnotherDevice:
    "Une carte de hauteurs est classée sous une autre machine.",
  aHeightMapOperationMustContainOneExplicitRectangular:
    "Une opération de carte de hauteurs doit contenir une seule grille rectangulaire G32 explicite.",
  aHomeSwitchReadsClosedOnlyWhileItsAxis:
    "Un contact d’origine n’est fermé que lorsque son axe est dessus ; ailleurs, le contact est coincé ou maintenu, ou son câble est abîmé.",
  aHomeSwitchReadsClosedOnlyWhileItsAxisV2:
    "Un contact d’origine n’est fermé que lorsque son axe est dessus. Ailleurs, le contact est coincé ou maintenu, ou son câble est abîmé.",
  aJobIsRunningOnTheMachineConnectingTo:
    "Un travail est en cours sur la machine. Se connecter à une autre machine en déconnecte OpenSpindle, mais la machine continue d’exécuter le programme. Utilisez d’abord Arrêter pour y mettre fin.",
  aJobIsRunningOnTheMachineDisconnectingEnds:
    "Un travail est en cours sur la machine. Se déconnecter met fin au suivi du travail par OpenSpindle, mais la machine continue d’exécuter le programme. Utilisez d’abord Arrêter pour y mettre fin.",
  aLaterProbeGridMeasuresHeightsFromItsFirst:
    "Une grille de palpage qui vient ensuite mesure les hauteurs depuis son premier point : le Z pièce est donc faux de toute différence de hauteur entre ce point et le dessus que ce palpage touche. Déplacez ce palpage après la grille, ou palpez là où la grille commence.",
  aLaterProbeGridMeasuresHeightsFromItsFirstV2:
    "Une grille de palpage qui vient ensuite mesure les hauteurs depuis son premier point : le Z pièce est donc faux de toute différence de hauteur entre ce point et celui-ci. Déplacez ce palpage après la grille, ou palpez là où la grille commence.",
  aMachiningOperationWhoseCutsAllRunAboveThe:
    "Une opération d’usinage dont toutes les coupes sont au-dessus de la matière a le Z zéro de son programme à un endroit où l’origine pièce ne le place pas, ou la matière est plus mince que prévu.",
  aMachiningOperationWhoseCutsAllRunBelowThe:
    "Une opération d’usinage dont toutes les coupes sont sous la matière a le Z zéro de son programme à un endroit où l’origine pièce ne le place pas.",
  aMakeraMachineStoresTwoAnchorsAnchor1And:
    "Une machine Makera enregistre deux repères : le repère 1 et le repère 2.",
  aModelIsAlreadyStoredUnderThisIdBut:
    "Un modèle est déjà enregistré sous cet identifiant mais n’a pas pu être lu : il n’a donc pas été remplacé.",
  aMoveCutsWhileTheSpindleIsStoppedOr:
    "Un mouvement coupe alors que la broche est arrêtée, ou tourne sans vitesse réglée.",
  aMoveNeedsTheMachineHomedFirst:
    "Un mouvement exige que la prise d’origine de la machine soit faite d’abord.",
  aMoveWouldHaveGonePastTheMachinesTravel:
    "Un mouvement aurait dépassé la course de la machine.",
  aPathIsSuppressedByWhereItIsSo:
    "Un parcours est supprimé d’après son emplacement : il le reste donc quand son parcours d’outil est généré de nouveau ; un emplacement où il n’y a plus de parcours ne supprime plus rien.",
  aPcbFileDialogIsAlreadyOpen: "Une fenêtre de fichier PCB est déjà ouverte.",
  aPcbProgramKeepsTheOriginKicadPlottedIt:
    "Un programme PCB garde l’origine depuis laquelle KiCad l’a tracé. Tracée depuis l’origine de la page, et non depuis une origine de perçage/placement située à l’origine pièce, la carte tombe à côté de la matière.",
  aPlateHoldsAtMost100Operations: "Une plaque contient au plus 100 opérations.",
  aPlateHoldsAtMostFixtures: "Une plaque contient au plus {{p0}} montages.",
  aPlateOnTheMachinesOriginRunsFromWherever:
    "Une plaque posée sur l’origine de la machine s’exécute depuis l’endroit où la machine garde son zéro pièce ; la dernière position lue la place dans la vue 3D et ses vérifications, qui doivent toujours concorder.",
  aPlateWithoutOperationsItMachinesNoneOrOnly:
    "Une plaque sans opération à usiner (aucune, ou seulement des opérations supprimées) n’a rien à exécuter ; Préparer ne signale rien pour elle.",
  aProbeFillsNothingButAProbeSlotAnywhere:
    "Une sonde n’occupe qu’un emplacement de sonde ; ailleurs, la machine couperait avec elle.",
  aProbeMoveEndedWithoutATouch:
    "Un mouvement de palpage s’est terminé sans contact.",
  aProgramIsAlreadyRunning: "Un programme est déjà en cours d’exécution.",
  aProgramThatStartsTheSpindleM3BeforeIt:
    "Un programme qui démarre la broche (M3) avant de régler une vitesse avec S tourne à la vitesse réglée avant lui, et ne se combine pas avec d’autres opérations.",
  aProjectHoldsAtMostHeightMaps:
    "Un projet contient au plus {{p0}} cartes de hauteurs.",
  aProjectHoldsAtMostVersions: "Un projet garde au plus {{p0}} versions.",
  aProjectModelCarriesNoUploadedFile:
    "Un modèle de projet ne contient aucun fichier envoyé.",
  aProjectSetsAtMostRules: "Un projet règle au plus {{p0}} règles.",
  aRapidMoveG0GoesIntoTheStock:
    "Un déplacement rapide (G0) entre dans la matière.",
  aReadAskedForWhileAProgramStreamsGoes:
    "Une lecture demandée pendant un programme se fait à la fin du programme. Un travail arrêté sur une pause peut lire la grille qu’il vient de palper.",
  aSavedVersionUsesAnOperationSourceTheFile:
    "Les données du projet ne sont pas valides : une version enregistrée utilise une source d’opération absente du fichier.",
  aSizeOrOffsetIsLargerThanTheFile:
    "une taille ou une position dépasse le fichier",
  aStartPlacedFromTheMachinesFactoryDefaultAnchor:
    "Un départ placé depuis les positions d’usine des repères tombe là où les vrais repères de la machine diffèrent.",
  aToolSetterReadingIsRequired: "Une mesure au palpeur d’outil est nécessaire",
  aToolWasFoundWhereNoneWasExpectedCheck:
    "Un outil a été trouvé là où il ne devait pas y en avoir. Vérifiez le râtelier d’outils.",
  aTouchPointIsCheckedAgainstTheStockWhich:
    "Un point de contact est comparé à la matière, dont la taille est nécessaire.",
  aTouchPointPlacedFromTheMachinesFactoryDefault:
    "Un point de contact placé depuis les positions d’usine des repères tombe là où les vrais repères de la machine diffèrent.",
  aTraceAfterMachiningHasStartedChecksTheOutline:
    "Un tracé après le début de l’usinage vérifie le contour trop tard.",
  aTraceBefore3dProbingThatSetsWorkX:
    "Un tracé placé avant un palpage 3D qui règle X ou Y pièce suit l’ancienne origine pièce de la machine, pas l’endroit où vont les coupes, sauf si le programme règle d’abord l’origine pièce, ce qu’il fait une fois les repères de la plaque lus depuis sa machine.",
  aVersionCannotBeItsOwnAncestor: "Une version ne peut pas venir d’elle-même.",
  aWorkOriginSetFromAnAnchorIsChecked:
    "Une origine pièce réglée depuis un repère est comparée aux repères enregistrés par la machine connectée, que Lire les repères charge.",
  aWorkOriginSetFromAnAnchorNeedsIts:
    "Une origine pièce réglée depuis un repère a besoin que ses repères soient lus depuis la machine connectée, pour laquelle la plaque est préparée ; sinon l’origine tombe à un endroit où le repère de la machine n’est pas.",
  aWorkspaceHoldsAtMost100Plates:
    "Un espace de travail contient au plus 100 plaques.",
  absoluteArcCentresG901: "Centres d’arc absolus (G90.1)",
  absoluteMachineZTheProbeTracesAtClearOf:
    "Z machine absolu auquel la sonde trace, dégagé de la matière et des montages. Makera règle le dégagement de la Z1 à {{p0}}.",
  accessories: "Accessoires",
  acrylic: "Acrylique",
  acrylicFinish: "Acrylique, finition",
  actuatorCommandIdentifiersExhausted:
    "Plus aucun identifiant de commande disponible pour l’actionneur.",
  actuatorTelemetryDidNotConfirmTheCommand:
    "La télémétrie de l’actionneur n’a pas confirmé la commande.",
  addAPlateInPrepare: "Ajoutez une plaque dans Préparer.",
  addAnOperationToThisPlateOrStopSuppressing:
    "Ajoutez une opération à cette plaque, ou rétablissez une opération supprimée.",
  added1ToolItsPlatesUseToYourTool:
    "1 outil utilisé par ses plaques a été ajouté à votre bibliothèque d’outils.",
  addedToolsItsPlatesUseToYourToolLibrary:
    "{{p0}} outils utilisés par ses plaques ont été ajoutés à votre bibliothèque d’outils.",
  additionalGeometryWarnings: "{{p0}} autres avertissements de géométrie.",
  air: "air",
  airBlow: "Soufflage d’air",
  airThroughTool: "air par l’outil",
  alarm: "{{p0}} (alarme {{p1}})",
  alarmV2: "Alarme",
  aluminiumAndCopper: "Aluminium et cuivre",
  aluminiumEndMill: "Fraise pour aluminium {{n0}}",
  aluminiumOFlute: "Fraise une dent pour aluminium {{n0}}",
  aluminum: "Aluminium",
  aluminum6061: "Aluminium 6061",
  aluminumCopperBrass: "ALUMINIUM/CUIVRE/LAITON",
  aluminumV2: "ALUMINIUM",
  anActuatorCommandIsInProgress: "Une commande de l’actionneur est en cours.",
  anAnchor: "un repère",
  anAnchoredGridThatExtendsBeyondTheStockAs:
    "Une grille placée depuis un repère palpe à côté de la matière si elle en dépasse, là où la matière est posée sur le plateau.",
  anAnchoredProbingOperationIsCheckedAgainstTheConnected:
    "Une opération de palpage depuis un repère est comparée aux repères enregistrés par la machine connectée, que Lire les repères charge.",
  anAnchoredProbingOperationNeedsThePlatesAnchorSnapshot:
    "Une opération de palpage depuis un repère a besoin des repères de la plaque lus depuis la machine connectée, pour laquelle la plaque est préparée.",
  anAnchoredStartsZBelowTheTopOfThe:
    "Un départ depuis un repère dont le Z est sous le dessus de la matière ou d’un montage placé dessous fait descendre la sonde dedans.",
  anAnchoredTouchPointOffTheStockSetsWork:
    "Un point de contact depuis un repère, en dehors de la matière, règle le Z pièce sur une autre surface.",
  anAxisHitALimitSwitch: "Un axe a touché un contact de fin de course.",
  anAxisRanItsFullTravelWithoutClosingIts:
    "Un axe a parcouru toute sa course sans fermer son contact d’origine, ou n’a pas bougé du tout, comme lorsque l’arrêt d’urgence est enfoncé. La Z1 fait sa prise d’origine au démarrage : l’alarme revient donc après un redémarrage tant que la cause n’est pas corrigée.",
  anEdgeLiesBeyondTheSupportedCoordinateRange:
    "Un bord est au-delà de la plage de coordonnées prise en charge.",
  anEntryCountIsTooLargeToUse: "un nombre d’entrées est trop grand",
  anEntryNeedsAZip64ExtraFieldItDoes:
    "une entrée a besoin d’un champ ZIP64 qu’elle n’a pas",
  anError: "une erreur",
  anOperation: "Une opération",
  anOperationWhosePathsAreAllSuppressedStillChanges:
    "Une opération dont tous les parcours sont supprimés change quand même d’outil et démarre la broche, pour ne rien couper.",
  anOutlinesMachineCoordinateTraceNeedsBoundedXAnd:
    "Le tracé d’un contour en coordonnées machine exige X et Y bornés et un F positif dans chaque bloc G53 G1.",
  anchor: "Repère {{n0}}",
  anchor1: "Repère avant gauche",
  anchor2: "Repère 2",
  anchor2MustBeWithinMmOfAnchor1:
    "Le repère 2 doit être à moins de {{p0}} mm du repère 1 en X et Y.",
  anchorIdsCannotContainControlCharacters:
    "Un identifiant de repère ne peut pas contenir de caractères de contrôle.",
  anchorIdsHaveAtMost200Characters:
    "Un identifiant de repère a au plus 200 caractères.",
  anchorIdsRepeat: "Des identifiants de repère se répètent.",
  anchorRetrievalStoppedBecauseTheDeviceIsNoLonger:
    "La lecture des repères s’est arrêtée car la machine n’est plus au repos. Réessayez quand elle l’est.",
  anchorsAreChangedOnAMachineThatLetsThem:
    "Les repères se modifient sur une machine qui l’autorise.",
  anchorsAreReadFromAMachineThatStoresThem:
    "Les repères se lisent depuis une machine qui les enregistre.",
  anchorsChangeable: "Repères modifiables",
  anchorsReadFromADeviceNeedItsIdAnd:
    "Des repères lus depuis une machine doivent porter son identifiant et l’heure de la lecture.",
  anchorsStored: "Repères enregistrés",
  and: "{{k0}} et {{k1}}",
  andMore: "{{p0}}, et {{p1}} de plus",
  anotherDeviceOperationIsWaitingForReplies:
    "Une autre opération sur la machine attend des réponses.",
  anotherProgramListensThere: "un autre programme y écoute déjà",
  antiStatic: "Antistatique",
  appearsMoreThanOnce: "{{p0}} « {{p1}} » apparaît plusieurs fois.",
  apply: "Appliquer",
  arcCentresStayOffsetsAndMovesStayAbsolute:
    "Les centres d’arc restent des décalages et les mouvements restent absolus.",
  arcsGivenByARadiusR: "Arcs donnés par un rayon (R)",
  array: "liste",
  assemblyGaugeLength: "longueur de jauge de l’assemblage",
  assignTool: "Attribuer un outil",
  atLine: "À la ligne {{n0}}.",
  atMostMb: "{{p0}} Mo au plus.",
  autoLevel: "Relevé de hauteurs automatique",
  autoScan: "Balayage automatique",
  autoZHeight: "Hauteur Z automatique",
  automaticWorkLightOff: "Extinction automatique de l’éclairage de travail",
  automaticWorkLightOffRequiresAnIdleMachineWith:
    "L’extinction automatique de l’éclairage exige une machine au repos, sans programme en cours.",
  automaticWorkLightOffRequiresTheSpindleToBe:
    "L’extinction automatique de l’éclairage exige que la broche soit arrêtée.",
  automaticWorkLightOffV2: "extinction automatique de l’éclairage",
  back: "Arrière",
  backEdge: "Bord arrière",
  backLeft: "Arrière gauche",
  backLeftBottom: "Arrière gauche, dessous",
  backLeftTop: "Arrière gauche, dessus",
  backLeftV2: "arrière gauche",
  backLeftV3: "Arrière gauche",
  backRight: "Arrière droit",
  backRightBottom: "Arrière droit, dessous",
  backRightTop: "Arrière droit, dessus",
  backRightV2: "arrière droit",
  backRightV3: "Arrière droit",
  backV2: "arrière",
  badMarkCoverage: "Repères visuels mal répartis",
  ballEndMill: "fraise boule",
  ballEndMillV2: "Fraise boule",
  ballNose: "Fraise boule {{n0}}",
  bedCleaning: "Nettoyage du plateau",
  bedModelUnavailable: "Modèle du plateau indisponible.",
  bedObstacles: "Obstacles sur le plateau",
  bedSetupIdsRepeat:
    "Des identifiants de configuration du plateau se répètent.",
  bedsStayInPlace: "Les plateaux restent en place.",
  beep: "Signal sonore",
  beepV2: "signal sonore",
  bille: "Bille",
  birchPlywood: "Contreplaqué de bouleau",
  bodyLength: "longueur du corps",
  boolean: "vrai ou faux",
  boringBar: "barre d’alésage",
  boringBarV2: "Barre d’alésage",
  bossCenter: "Centre de bossage",
  bottom: "Dessous",
  bottomCenter: "Centre du dessous",
  bowlAndJuiceGrooveBit: "Fraise à bols et rainures à jus {{n0}}",
  bowlAndTrayBit: "Fraise à bols et plateaux {{n0}}",
  brass: "Laiton",
  bullNoseEndMill: "fraise torique",
  bullNoseEndMillV2: "Fraise torique",
  bytes: "{{n0}} octets",
  calibrationChangedOrExpired: "L’étalonnage a changé ou expiré",
  cameraDiscrepancyExceedsPlanMargin:
    "L’écart de la caméra dépasse la marge du plan",
  cameraNotAvailable: "Caméra indisponible",
  cameraReviewOnly: "Vérification à la caméra uniquement",
  cancelledByStop: "Annulé par l’arrêt.",
  cannotExportAnInvalidToolLibrary:
    "Impossible d’exporter une bibliothèque d’outils non valide.",
  cannotListenForFusion360ConnectionsCloseOtherOpenspindle:
    "Impossible d’attendre les connexions de Fusion 360. Fermez les autres fenêtres d’OpenSpindle, puis redémarrez OpenSpindle.",
  cannotReachFusionOpenFusionAndStartTheOpenspindle:
    "Impossible de joindre Fusion. Ouvrez Fusion et démarrez le complément OpenSpindle Bridge.",
  cannotSaveTheSetting: "Impossible d’enregistrer le réglage.",
  carbide: "Carbure",
  carbideV2: "carbure",
  carbonFiber: "Fibre de carbone",
  center: "Centre",
  centerDrill: "foret à centrer",
  centerDrillV2: "Foret à centrer",
  ceramics: "céramique",
  chamferBit: "Fraise à chanfreiner {{n0}}",
  chamferMill: "fraise à chanfreiner",
  chamferMillV2: "Fraise à chanfreiner",
  chamferMillV3: "Fraise à chanfreiner {{n0}}",
  changeTheSpeedWhileTheSpindleRunsWithoutMotion:
    "Changez la vitesse pendant que la broche tourne sans mouvement.",
  changeToT: "Passage à l’outil T{{n0}}",
  changeTool: "Changer d’outil",
  changeToolV2: "changement d’outil",
  changesASettingTheZ1Stores: "modifie un réglage enregistré par la Z1",
  changesASettingTheZ1StoresV2:
    "{{p0}} modifie un réglage enregistré par la Z1.",
  changesTheZ1sFactorySettings: "modifie les réglages d’usine de la Z1",
  changesTheZ1sFactorySettingsV2:
    "{{p0}} modifie les réglages d’usine de la Z1.",
  changingTheToolRequiresAnIdleMachineWithNo:
    "Changer d’outil exige une machine au repos, sans programme en cours.",
  checkControllerProbeAnchorsAndJobChecklist:
    "Vérifiez la machine, la sonde, les repères et la liste de contrôle du travail",
  checkTheMachine: "Vérifiez la machine.",
  checkTheSwitchAndItsCableThenReadThe:
    "Vérifiez le contact et son câble, puis relisez les contacts.",
  checksummedNcCannotBeRewrittenSafely:
    "Un programme NC avec sommes de contrôle ne peut pas être réécrit sans risque.",
  chooseAFile: "Choisissez un fichier {{p0}}.",
  chooseAFusionProgramToImport: "Choisissez un programme Fusion à importer.",
  chooseASafeFileName: "Choisissez un nom de fichier sûr en {{p0}}.",
  chooseAStepStepStpOrBinaryGltfGlb:
    "Choisissez un fichier STEP (.step, .stp) ou glTF binaire (.glb).",
  chooseAToolNumberFrom1To999999: "Choisissez un numéro d’outil de 1 à 999999.",
  chooseAValidBinaryGltfGlbModel:
    "Choisissez un modèle glTF binaire (.glb) valide.",
  chooseAnAnswerOrSkipThisQuestion:
    "Choisissez une réponse ou passez cette question.",
  chooseAnAnswerToContinue: "Choisissez une réponse pour continuer.",
  chooseEachMachineTypeOnce:
    "Choisissez chaque type de machine une seule fois.",
  chooseEdgesToTracePickEdgesOrStockOutline:
    "Choisissez les bords à tracer : Choisir des bords, ou Contour de la matière.",
  chooseMillDrillToMakeEveryHoleWithOne:
    "Choisissez Perçage à la fraise pour faire tous les trous avec une seule fraise.",
  chooseTheDeviceForTheWholeProject:
    "Choisissez la machine pour tout le projet.",
  chooseUniqueAxesToZero: "Choisissez des axes différents à mettre à zéro.",
  chosenEdgesAreOfSomethingThePlateNoLonger:
    "{{p0}} bords choisis appartiennent à un élément que la plaque n’a plus sur son plateau, ou qui n’est plus à plat : retirez-les.",
  chromatic: "Chromatique",
  chuckFace: "Face du mandrin",
  clearAcrylic: "Acrylique transparent",
  clearHeightMap: "Effacer la carte de hauteurs",
  clearHeightMapV2: "effacement de la carte de hauteur",
  clearTheAlarmBeforeUsingThisControl:
    "Effacez l’alarme avant d’utiliser cette commande.",
  clearanceHeight: "Hauteur de dégagement",
  clearingHeightCompensationIsSupportedOnlyForExplicitAnchored:
    "Effacer la compensation de hauteur n’est accepté que pour un placement explicite de la sonde depuis un repère.",
  clearingTheHeightMapRequiresAnIdleMachineWith:
    "Effacer la carte de hauteurs exige une machine au repos, sans programme en cours.",
  clickConnectToOpenspindleInFusion360ToConnect:
    "Cliquez sur Connect to OpenSpindle dans Fusion 360 pour vous connecter.",
  close: "Fermer",
  closeTheColletOrClearTheActuatorFaultBefore:
    "Fermez la pince ou effacez le défaut de l’actionneur avant la prise d’origine.",
  closedByTheApp: "fermé par l’application",
  commandsRunAndReadsGoInTheMachineStates:
    "Les commandes, Exécuter et les lectures passent dans les états de la machine où le firmware les accepte.",
  commentsInsideANumericWordCannotBeRewrittenSafely:
    "Un commentaire à l’intérieur d’un mot numérique ne peut pas être réécrit sans risque.",
  compressionEndMill: "Fraise à compression {{n0}}",
  configurationAvailable: "Configuration disponible",
  configurationTransferFailed: "Échec du transfert de configuration : {{p0}}",
  configureTheRackFirst: "Configurez d’abord le râtelier.",
  connectADeviceFirst: "Connectez d’abord une machine.",
  connectTheActuatorFirst: "Connectez d’abord l’actionneur.",
  connected: "Connecté : {{p0}} ({{p1}})",
  connectingTo: "Connexion à {{p0}}:{{p1}}",
  connectionLost: "Connexion perdue.",
  connectionLostBeforePartOfStartedCheckTheMachine:
    "Connexion perdue avant le démarrage de la partie {{p0}} sur {{p1}}. Vérifiez la machine avant de vous reconnecter.",
  connectionLostTheJobMayStillBeRunningOn:
    "Connexion perdue. Le travail est peut-être encore en cours sur la machine ; vérifiez-la avant de vous reconnecter.",
  consoleCommand: "Commande de console",
  partTooThinForOperation:
    "{{p0}} : La pièce est plus fine que la matière. Prenez de la matière de son épaisseur.",
  partToolTooLargeForGapForOperation:
    "{{p0}} : La fraise est trop grosse pour un trou, un creux ou un passage de la pièce.",
  partTabsDoNotFitForOperation:
    "{{p0}} : Les attaches de la pièce ne tiennent pas autour d’elle.",
  partTabsNotHeldForOperation:
    "{{p0}} : La plaque ne laisse pas assez de métal autour de la pièce pour ses attaches.",
  partLimitExceededForOperation:
    "{{p0}} : La pièce dépasse les limites de calcul.",
  partNotHeldForOperation:
    "{{p0}} : Aucune bride ne tient l’extérieur de la matière.",
  partLooseStockForOperation:
    "{{p0}} : Un morceau de matière se détacherait à côté de la pièce.",
  partLooseForOperation: "{{p0}} : La pièce découpée peut se détacher.",
  partInvalidClearanceForOperation:
    "{{p0}} : Les données de dégagement de la pièce sont invalides.",
  partInvalidDimensionsForOperation:
    "{{p0}} : Les dimensions de la pièce sont invalides.",
  partRoundedCornersForOperation:
    "{{p0}} : Les coins intérieurs gardent le rayon de la fraise.",
  partHolderUnknownForOperation:
    "{{p0}} : Le passage du porte-outil n’a pas pu être vérifié.",
  partFixtureFromPhotoForOperation:
    "{{p0}} : Des fixations ne sont placées que d’après la photo. Vérifiez leur place, puis verrouillez-les.",
  partFlutesTooShortForOperation:
    "{{p0}} : Les dents de la fraise sont plus courtes que la profondeur de coupe et sa queue est plus large : elle heurterait la matière.",
  partFlutesShortForOperation:
    "{{p0}} : Les dents de la fraise sont plus courtes que la profondeur de coupe : sa queue peut frotter dans la découpe.",
  partRoundedFeetForOperation:
    "{{p0}} : Les coins de la fraise sont arrondis : elle laisse du métal au pied des parois. Prenez une fraise à bout carré.",
  partFromModel: "Pièce depuis un modèle",
  partOutsideStockForOperation: "{{p0}} : La pièce sort de la matière.",
  partOverCutoutForOperation:
    "{{p0}} : La pièce passe sur un trou de la matière.",
  partHitsClampForOperation: "{{p0}} : L’outil passe trop près d’une bride.",
  partHitsClampNamed:
    "{{p0}} : L’outil passe trop près d’une bride. Fixation ou découpe : {{p1}}.",
  partHitsScrewForOperation: "{{p0}} : L’outil passe trop près d’une vis.",
  partHitsScrewNamed:
    "{{p0}} : L’outil passe trop près d’une vis. Fixation ou découpe : {{p1}}.",
  partHitsObstacleForOperation:
    "{{p0}} : L’outil passe trop près d’un obstacle.",
  partHitsObstacleNamed:
    "{{p0}} : L’outil passe trop près d’un obstacle. Fixation ou découpe : {{p1}}.",
  partHolderHitsForOperation:
    "{{p0}} : Le porte-outil touche la matière ou une fixation.",
  partHolderHitsNamed:
    "{{p0}} : Le porte-outil touche la matière ou une fixation. Fixation ou découpe : {{p1}}.",
  partTouchesOtherCutForOperation:
    "{{p0}} : La pièce touche une autre découpe.",
  partTouchesOtherCutNamed:
    "{{p0}} : La pièce touche une autre découpe. Fixation ou découpe : {{p1}}.",
  partToolTooLargeForOperation:
    "{{p0}} : La fraise est trop grosse pour un trou de la pièce.",
  partTooTallForOperation: "{{p0}} : La pièce est plus épaisse que la matière.",
  partTabTooHighForOperation:
    "{{p0}} : Une attache est plus haute que la matière.",
  partTabsOverlapForOperation:
    "{{p0}} : Les attaches et leurs rampes se chevauchent.",
  partNoStockForOperation:
    "{{p0}} : La pièce demande de la matière sur la plaque.",
  partNoToolForOperation: "{{p0}} : Choisissez une fraise pour la pièce.",
  contour: "Contour",
  contourFixtureName: "Fixation ou contour : {{p0}}.",
  contourFixtureFromPhotoForOperation:
    "{{p0}}: Certaines fixations sont seulement là où la photo les montre. Vérifiez leur place, puis verrouillez-les.",
  contourHitsClamp: "L’outil passe trop près d’une bride.",
  contourHitsClampForOperation: "{{p0}}: L’outil passe trop près d’une bride.",
  contourHitsClampNamed:
    "{{p0}}: L’outil passe trop près d’une bride. Fixation ou contour : {{p1}}.",
  contourHitsObstacle: "L’outil passe trop près d’un obstacle.",
  contourHitsObstacleForOperation:
    "{{p0}}: L’outil passe trop près d’un obstacle.",
  contourHitsObstacleNamed:
    "{{p0}}: L’outil passe trop près d’un obstacle. Fixation ou contour : {{p1}}.",
  contourHitsScrew: "L’outil passe trop près d’une vis.",
  contourHitsScrewForOperation: "{{p0}}: L’outil passe trop près d’une vis.",
  contourHitsScrewNamed:
    "{{p0}}: L’outil passe trop près d’une vis. Fixation ou contour : {{p1}}.",
  contourHolderHits: "Le porte-outil ne dégage pas la matière ou la fixation.",
  contourHolderHitsForOperation:
    "{{p0}}: Le porte-outil ne dégage pas la matière ou la fixation.",
  contourHolderHitsNamed:
    "{{p0}}: Le porte-outil ne dégage pas la matière ou la fixation. Fixation ou contour : {{p1}}.",
  contourHolderUnknown: "Le dégagement du porte-outil n’a pas pu être vérifié.",
  contourHolderUnknownForOperation:
    "{{p0}}: Le dégagement du porte-outil n’a pas pu être vérifié.",
  contourInnerCornerTooSmall:
    "Le rayon du coin intérieur est trop petit pour l’outil.",
  contourInnerCornerTooSmallForOperation:
    "{{p0}}: Le rayon du coin intérieur est trop petit pour l’outil.",
  contourInvalidDimensions: "Dimensions du contour invalides.",
  contourInvalidDimensionsForOperation:
    "{{p0}}: Dimensions du contour invalides.",
  contourInvalidInput: "Les données de sécurité du contour sont invalides.",
  contourInvalidInputForOperation:
    "{{p0}}: Les données de sécurité du contour sont invalides.",
  contourLimitExceeded: "Le contour dépasse les limites de planification.",
  contourLimitExceededForOperation:
    "{{p0}}: Le contour dépasse les limites de planification.",
  contourLoosePart: "La pièce découpée risque de se détacher.",
  contourLoosePartForOperation:
    "{{p0}}: La pièce découpée risque de se détacher.",
  contourNoDiameter: "Le diamètre de coupe de l’outil du contour est inconnu.",
  contourNoDiameterForOperation:
    "{{p0}}: Le diamètre de coupe de l’outil du contour est inconnu.",
  contourNoStock:
    "La découpe de contour nécessite de la matière sur la plaque.",
  contourNoStockForOperation:
    "{{p0}}: La découpe de contour nécessite de la matière sur la plaque.",
  contourNoTool: "Affectez un outil de coupe au contour.",
  contourNoToolForOperation: "{{p0}}: Affectez un outil de coupe au contour.",
  contourOutsideStock: "Le contour sort de la matière.",
  contourOutsideStockForOperation: "{{p0}}: Le contour sort de la matière.",
  contourOverCutout: "Le contour traverse une découpe débouchante.",
  contourOverCutoutForOperation:
    "{{p0}}: Le contour traverse une découpe débouchante.",
  contourStockNotHeld: "Aucune bride ne maintient l’extérieur de la matière.",
  contourStockNotHeldForOperation:
    "{{p0}}: Aucune bride ne maintient l’extérieur de la matière.",
  contourTabTooHigh: "Une attache dépasse l’épaisseur de la matière.",
  contourTabTooHighForOperation:
    "{{p0}}: Une attache dépasse l’épaisseur de la matière.",
  contourTabsOverlap: "Les attaches et leurs rampes se chevauchent.",
  contourTabsOverlapForOperation:
    "{{p0}}: Les attaches et leurs rampes se chevauchent.",
  contourToolTooLarge: "L’outil est trop grand pour le contour.",
  contourToolTooLargeForOperation:
    "{{p0}}: L’outil est trop grand pour le contour.",
  contourTouchesOtherCut: "Le contour touche un autre contour.",
  contourTouchesOtherCutForOperation:
    "{{p0}}: Le contour touche un autre contour.",
  contourTouchesOtherCutNamed:
    "{{p0}}: Le contour touche un autre contour. Fixation ou contour : {{p1}}.",
  contourUnsafeZ: "La hauteur de sécurité du contour est insuffisante.",
  contourUnsafeZForOperation:
    "{{p0}}: La hauteur de sécurité du contour est insuffisante.",
  convertTheArcCentres: "Convertir les centres d’arc",
  convertingThisStepFileTookTooLong:
    "La conversion de ce fichier STEP a pris trop de temps.",
  coordinatesAndOffsets: "Coordonnées et décalages",
  copper: "Cuivre",
  copy: "Copie de {{p0}}",
  coreBoxBit: "Fraise à gorge {{n0}}",
  cornBit: "Fraise maïs {{n0}}",
  corner: "Coin",
  cornerRadius: "rayon de coin",
  cornerV2: "Coin de {{k0}}",
  couldNotBeDecompressed: "{{p0}} n’a pas pu être décompressé : {{p1}}.",
  couldNotBeRead: "{{p0}} : lecture impossible : {{p1}}",
  couldNotBeRestored: "{{p0}} : restauration impossible : {{p1}}",
  couldNotConnectTo: "Impossible de se connecter à {{p0}}:{{p1}}.",
  couldNotConnectToV2: "Impossible de se connecter à {{p0}}:{{p1}} ({{p2}}).",
  couldNotExportThePlate: "Impossible d’exporter la plaque.",
  couldNotLoad: "Impossible de charger {{p0}} ({{p1}}).",
  couldNotLoadAToolCatalog: "Impossible de charger un catalogue d’outils.",
  couldNotLoadTheToolCatalogs: "Impossible de charger les catalogues d’outils.",
  couldNotLoadTools: "Impossible de charger les outils {{p0}}.",
  couldNotOpen: "Impossible d’ouvrir {{p0}} : {{p1}}",
  couldNotOpenItListsMoreThan65535:
    "Impossible d’ouvrir {{p0}} : il liste plus de 65 535 fichiers.",
  couldNotReachCheckThatTheMachineIsOn:
    "Impossible de joindre {{p0}}:{{p1}}. Vérifiez que la machine est sur ce réseau et qu’OpenSpindle peut utiliser le réseau local : Réglages Système › Confidentialité et sécurité › Réseau local.",
  couldNotReadDeviceAnchors: "Impossible de lire les repères de la machine.",
  couldNotSetTheDevicesClock: "Impossible de régler l’horloge de la machine",
  couldNotWriteToTheActuator: "Impossible d’écrire à l’actionneur.",
  counterSink: "fraise à lamer conique",
  counterSinkV2: "Fraise à lamer conique",
  coverOpen: "Capot ouvert",
  cutAtMmMinOrSlower: "Coupez à {{p0}} mm/min au plus.",
  cutNoDeeperThanMmBelow: "Ne coupez pas à plus de {{p0}} mm sous {{p1}}.",
  cutNoDeeperThanMmUnderTheStock:
    "Ne coupez pas à plus de {{p0}} mm sous la matière.",
  cutOutDepth: "Profondeur de la découpe",
  cutOutWidth: "Largeur de la découpe",
  cutOutXMustNotBeNegative: "Le X de la découpe ne doit pas être négatif.",
  cutOutYMustNotBeNegative: "Le Y de la découpe ne doit pas être négatif.",
  cutSimulation: "Simulation de coupe",
  cutsAtUpToMmMinOverTheMm:
    "coupe jusqu’à {{p0}} mm/min, au-delà de la limite de {{p1}} mm/min",
  cutsAtUpToMmMinOverTheMmV2:
    "{{p0}} coupe jusqu’à {{p1}} mm/min, au-delà de la limite de {{p2}} mm/min.",
  cutsMmBelowOverTheMmLimit:
    "coupe à {{p0}} mm sous {{p1}}, au-delà de la limite de {{p2}} mm",
  cutsMmBelowOverTheMmLimitV2:
    "{{p0}} coupe à {{p1}} mm sous {{p2}}, au-delà de la limite de {{p3}} mm.",
  cutsMmUnderTheStockOverTheMmLimit:
    "coupe à {{p0}} mm sous la matière, au-delà de la limite de {{p1}} mm",
  cutsMmUnderTheStockOverTheMmLimitV2:
    "{{p0}} coupe à {{p1}} mm sous la matière, au-delà de la limite de {{p2}} mm.",
  cutsOnlyAboveTheStockItsLowestCutIs:
    "{{p0}} coupe uniquement au-dessus de la matière : sa coupe la plus basse est {{p1}} mm au-dessus du dessus de la matière. Vérifiez le Z de l’origine pièce et la hauteur de la matière.",
  cutsOnlyBelowTheStockItsHighestCutIs:
    "{{p0}} coupe uniquement sous la matière : sa coupe la plus haute est {{p1}} mm sous le bas de la matière. Vérifiez le Z de l’origine pièce ; un programme coupe en général vers le bas depuis Z0 sur le dessus de la matière.",
  cutsOutsideTheStockMmFromTheWorkOrigin:
    "{{p0}} coupe en dehors de la matière : {{p1}} mm depuis l’origine pièce, alors que la matière est à {{p2}}.",
  cutsReachTheStockFromAbove: "Les coupes atteignent la matière par le dessus",
  cutsReachTheStockFromBelow: "Les coupes atteignent la matière par le dessous",
  cutsThatReachBeyondTheStockAsPlacedAre:
    "Des coupes qui dépassent de la matière telle qu’elle est placée méritent une vérification : c’est à cela que sert un tracé de contour.",
  cutsWhileTheSpindleIsStopped: "{{p0}} coupe alors que la broche est arrêtée.",
  cutsWithTheSpindleStoppedOrWithoutASpeed:
    "{{p0}} coupe avec la broche arrêtée ou sans vitesse.",
  cutterCompensationG41G42: "Compensation de fraise (G41, G42)",
  cuttingPresets: "Préréglages de coupe",
  default: "Par défaut",
  defaultPreset: "Préréglage par défaut",
  defaultPresetV2: "Préréglage par défaut",
  defaultStock: "matière par défaut",
  defaultTool: "outil par défaut",
  defaultV2: "par défaut",
  defaultV3: "{{p0}} (par défaut)",
  deletesAFileOnTheZ1sStorage: "supprime un fichier de la mémoire de la Z1",
  deletesAFileOnTheZ1sStorageV2:
    "{{p0}} supprime un fichier de la mémoire de la Z1.",
  depth: "Profondeur",
  design: "Modèle",
  deviceAssistSettingsChangedDuringTransferReviewThemBefore:
    "Les réglages d’assistance de la machine ont changé pendant le transfert. Vérifiez-les avant d’exécuter.",
  deviceConnected: "Machine connectée",
  deviceDidNotReturnMakeraFramedData:
    "La machine n’a pas renvoyé de données au format Makera.",
  deviceFrameBufferExceededItsLimit:
    "La mémoire de réception de la machine a dépassé sa limite.",
  deviceFrameCrcVerificationFailed:
    "Échec du contrôle CRC d’une trame de la machine.",
  deviceStatusStoppedRespondingTheConnectionWasClosed:
    "La machine ne donne plus son état. La connexion a été fermée.",
  deviceTextResponseExceededItsLimit:
    "La réponse texte de la machine a dépassé sa limite.",
  diameter: "diamètre",
  diameterOffset: "correcteur de diamètre",
  diamond: "Diamant",
  differentCapture: "Ce n’est pas la même photo",
  disabled: "désactivé",
  disconnected: "Déconnecté : {{p0}}",
  disconnectedBeforeTheDeviceWasConnected:
    "Déconnecté avant que la machine soit connectée.",
  disconnectedV2: "Déconnecté",
  displaysTheMobileSidebar: "Affiche le panneau latéral.",
  distance: "Distance {{p0}}",
  doNothingOnTheZ1ButAnOperationWith:
    "{{p0}} ne font rien sur la Z1, mais une opération qui les contient ne se combine pas avec d’autres.",
  doesNotContainARecognizedToolLibrary:
    "{{p0}} ne contient pas de bibliothèque d’outils reconnue.",
  doesNothingOnTheZ1ButAnOperationWith:
    "{{p0}} ne fait rien sur la Z1, mais une opération qui le contient ne se combine pas avec d’autres.",
  dovetailMill: "fraise à queue d’aronde",
  dovetailMillV2: "Fraise à queue d’aronde",
  dowelHole: "Trou de goupille",
  dowelPin411Mm: "Goupille · 4 × 11 mm",
  downCutEndMill: "Fraise descendante {{n0}}",
  downCutFishtailEndMill: "Fraise queue de poisson descendante {{n0}}",
  downCutOFlute: "Fraise une dent descendante {{n0}}",
  dreaniqueAcrylicRpmMmMinMmDeepCompressedAir:
    "Dreanique, acrylique : {{p0}} tr/min, {{p1}} mm/min, {{p2}} mm de profondeur ; air comprimé fortement recommandé. Le préréglage prend le bas de la plage.",
  dreaniqueAluminiumAndCopperRpmMmMinUpTo:
    "Dreanique, aluminium et cuivre : {{p0}} tr/min, {{p1}} mm/min, jusqu’à {{p2}} de profondeur en rainurage et {{p3}} en fraisage latéral ; air comprimé ou brouillard fortement recommandé. Le préréglage prend le bas de la plage et la profondeur de rainurage.",
  dreaniqueHasNo3RowThisIsIts2:
    "Dreanique n’a pas de ligne Ø3 ; c’est sa ligne Ø2.5.",
  dreaniqueRpmMmMinThePresetTakesTheLow:
    "Dreanique : {{p0}} tr/min, {{p1}} mm/min. Le préréglage prend le bas de la plage.",
  dreaniqueRpmMmMinUpToDeepSlottingAnd:
    "Dreanique : {{p0}} tr/min, {{p1}} mm/min, jusqu’à {{p2}} de profondeur en rainurage et {{p3}} en fraisage latéral ; brouillard ou liquide de coupe obligatoire pour l’aluminium et le cuivre. Le préréglage prend le bas de la plage et la profondeur de rainurage.",
  dreaniqueSoftWoodAndPlasticRpmMmMinMm:
    "Dreanique, bois tendre et plastique : {{p0}} tr/min, {{p1}} mm/min, {{p2}} mm de profondeur. Le préréglage prend le bas de la plage.",
  drill: "foret",
  drillV2: "Foret",
  drillV3: "Foret {{n0}}",
  drop: "Retirer {{k0}}",
  dropG43AndH: "Retirer G43 et H",
  dropG911: "Retirer G91.1",
  dropM4: "Retirer M4",
  dropM4982: "Retirer M498.2",
  duplicateFixtureDefinitionWasDropped:
    "La définition de montage en double « {{p0}} » a été écartée.",
  duplicateStepEntityIdentifier: "Identifiant d’entité STEP en double.",
  eStopPressed: "Arrêt d’urgence enfoncé",
  eachAddedAnchorNeedsItsOwnId:
    "Chaque repère ajouté a besoin de son propre identifiant.",
  eachAnchorNeedsItsOwnId: "Chaque repère a besoin de son propre identifiant.",
  edgesAreTracedFromTheAnchorsOfThePlates:
    "Les bords se tracent depuis les repères de la machine de la plaque : lisez-les.",
  edit: "Modifier",
  editToolRack: "Modifier le râtelier d’outils",
  electronicsOverheated: "Électronique en surchauffe",
  emergencyStop: "Arrêt d’urgence",
  emptyPlate: "Plaque vide",
  emptyProject: "Projet vide",
  endMill: "Fraise {{n0}}",
  engraving: "gravure",
  engravingBit: "Fraise à graver {{n0}}",
  engravingV2: "Gravure",
  enterAName: "Saisissez un nom.",
  enterAPortFrom1To65535: "Saisissez un port de 1 à 65535.",
  enterAStockName: "Saisissez un nom de matière.",
  enterTheFullPathOfPcb2gcode: "Saisissez le chemin complet de pcb2gcode.",
  enterTheSixDigitCodeShownInFusion360:
    "Saisissez le code à six chiffres affiché dans Fusion 360.",
  eraseStoredToolDataM4982:
    "Effacement des données d’outil enregistrées (M498.2)",
  error: "Erreur",
  errorDialog: "fenêtre d’erreur",
  everyEntryOfThePlatesToolTableNeedsA:
    "Chaque entrée de la table d’outils de la plaque a besoin d’un outil de la bibliothèque.",
  everyHomeSwitchReadsOpenAsItShouldAway:
    "Tous les contacts d’origine sont ouverts, comme il se doit loin de l’origine. Observez la prochaine prise d’origine : Z monte d’abord, puis X et Y bougent. L’axe qui s’arrête trop tôt ou continue de pousser est celui à vérifier : appuyez sur son contact à la main et relisez, il doit être fermé.",
  everyPathOfIsSuppressedSoItChangesTools:
    "Tous les parcours de {{p0}} sont supprimés : elle change d’outil et démarre la broche pour ne rien couper. Supprimez plutôt l’opération.",
  everyPointMeasured: "Tous les points mesurés",
  everyPointOfTheGridHasAMeasuredHeight:
    "Chaque point de la grille a une hauteur mesurée.",
  everyRequestGoesToAConnectedDevice:
    "Chaque demande s’adresse à une machine connectée.",
  exceedsHalfTheCuttingDiameter:
    "{{p0}} dépasse la moitié du diamètre de coupe.",
  exceedsHalfTheCuttingDiameterV2: "Dépasse la moitié du diamètre de coupe.",
  exceedsMaximumThreadPitch: "{{p0}} dépasse le pas de filetage maximal.",
  exceedsMaximumThreadPitchV2: "Dépasse le pas de filetage maximal.",
  exceedsOverallLength: "{{p0}} dépasse la longueur totale.",
  exceedsOverallLengthV2: "Dépasse la longueur totale.",
  exceedsOveralllength: "dépasse la longueur totale (overallLength).",
  exceedsOveralllengthV2: "{{p0}} dépasse la longueur totale (overallLength).",
  exceedsTheCuttingDiameter: "{{p0}} dépasse le diamètre de coupe.",
  exceedsTheCuttingDiameterV2: "Dépasse le diamètre de coupe.",
  exceedsTheFileSizeLimit: "{{p0}} dépasse la limite de taille de fichier.",
  exceedsThreadpitchmax: "dépasse le pas de filetage maximal (threadPitchMax).",
  exceedsThreadpitchmaxV2:
    "{{p0}} dépasse le pas de filetage maximal (threadPitchMax).",
  executableContentFollowsM2M30SplitOrCorrectThe:
    "Du contenu exécutable suit M2/M30. Séparez ou corrigez la source avant de la combiner.",
  executableLineExceedsTheFirmwaresByteLineLimitShorten:
    "La ligne exécutable {{p0}} dépasse la limite de {{p1}} octets par ligne du firmware. Raccourcissez le bloc NC avant d’exécuter.",
  executableLineMustUseAsciiCharacters:
    "La ligne exécutable {{p0}} doit utiliser des caractères ASCII.",
  executableWordsFollowM2M30InThisBlockSplit:
    "Des mots exécutables suivent M2/M30 dans ce bloc ; séparez ou corrigez la source.",
  expected: "Élément attendu : {{p0}}.",
  expectedASha256Digest: "Une empreinte SHA-256 est attendue.",
  faceMill: "fraise à surfacer",
  faceMillV2: "Fraise à surfacer",
  failedItsCrc32Check: "{{p0}} a échoué au contrôle CRC-32.",
  feedMustBeGreaterThanZero: "L’avance doit être supérieure à zéro.",
  feedOverride: "Correction d’avance",
  feedOverrideV2: "correction d’avance",
  fields: "{{n0}} champs",
  fileTransferTimedOutTheProgramWasNotStarted:
    "Le transfert du fichier a dépassé le délai. Le programme n’a pas été démarré.",
  findAWorkOrigin: "trouver une origine pièce",
  findAnInsideCornerAndSetTheWorkOrigin:
    "Trouver un coin intérieur et y placer l’origine pièce.",
  findAnOutsideCornerOfTheStockAndSet:
    "Trouver un coin extérieur de la matière et y placer l’origine pièce.",
  findTheCenterOfABossSuchAsThe:
    "Trouver le centre d’un bossage, comme la matière elle-même, et y placer l’origine pièce.",
  findTheCenterOfAPocketOrBoreAnd:
    "Trouver le centre d’une poche ou d’un alésage et y régler X et Y pièce.",
  firmwareAnchorCoordinatesAreInvalid:
    "Les coordonnées de repère du firmware ne sont pas valides.",
  firmwareCommandsRmConfigSetPlay:
    "Commandes du firmware (rm, config-set, play)",
  firmwareCouldNotReadAnchorSettings:
    "Le firmware n’a pas pu lire les réglages de repère.",
  firmwareCouldNotStoreAnchorSettings:
    "Le firmware n’a pas pu enregistrer les réglages de repère.",
  firmwareHValueAfterTheFirstSurfaceContactNot:
    "Valeur H du firmware après le premier contact avec la surface ; ce n’est pas une position Z initiale absolue.",
  firmwareRejectedAnchorRetrieval:
    "Le firmware a refusé la lecture des repères : {{p0}}",
  firmwareRejectedTheAnchorSetting:
    "Le firmware a refusé le réglage de repère : {{p0}}",
  firmwareSetting: "réglage de firmware {{p0}}",
  firmwareSettingIsUnavailableOrInvalid:
    "Le réglage de firmware {{p0}} est indisponible ou non valide.",
  fishtailEndMill: "Fraise queue de poisson {{n0}}",
  fixture: "montage",
  fixtureDefinitionCouldNotBeReadAndWasDropped:
    "La définition de montage {{p0}} n’a pas pu être lue et a été écartée : {{p1}}.",
  fixtureDefinitionIdsRepeat:
    "Des identifiants de définition de montage se répètent.",
  fixtureDefinitionLeftOutWhichThisVersionOfOpenspindle:
    "Définition de montage « {{p0}} » : {{p1}} non repris, que cette version d’OpenSpindle n’utilise pas : {{p2}}.",
  fixtureModelUnavailable: "Modèle du montage indisponible.",
  fixtureModelsAreNotInYourModelsLibrarySo:
    "{{p0}} modèles de montage ne sont pas dans votre bibliothèque de modèles : le projet ne les contient donc pas.",
  fixtureProfileBedSetupWithMissingFixtureDefinitionsLeft:
    "Profil de montage « {{p0}} », configuration du plateau « {{p1}} » : {{p2}} dont la définition de montage manque, non repris.",
  fixtureProfileCouldNotBeReadAndWasDropped:
    "Le profil de montage « {{p0}} » n’a pas pu être lu et a été écarté{{p1}}.",
  fixtureProfileWasLeftOutWhichThisVersionOf:
    "Profil de montage « {{p0}} » : {{p1}} non repris, que cette version d’OpenSpindle n’utilise pas : {{p2}}.",
  fixtureProfileWereLeftOutWhichThisVersionOf:
    "Profil de montage « {{p0}} » : {{p1}} non repris, que cette version d’OpenSpindle n’utilise pas : {{p2}}.",
  fixtureProfilesBeyondTheLimitWereDropped:
    "{{p0}} profils de montage au-delà de la limite ont été écartés.",
  fixturesChangeThroughTheirOwnCommands:
    "Les montages se modifient par leurs propres commandes.",
  flatEndMill: "fraise à bout plat",
  flatEndMillV2: "Fraise à bout plat",
  flatSurface: "Surface plane",
  flood: "arrosage",
  floodAndMist: "arrosage et brouillard",
  floodAndThroughTool: "arrosage et par l’outil",
  flute: "{{n0}}, {{n1}} goujure",
  fluteLength: "longueur de coupe",
  flutes: "{{n0}}, {{n1}} goujures",
  flutesHss: "{{n0}}, {{n1}} goujures, acier rapide",
  flutesTiCoated: "{{n0}}, {{n1}} goujures, revêtement titane",
  flutesTitanium: "{{n0}}, {{n1}} goujures, titane",
  forgettingTheTool: "l’oubli de l’outil",
  framePayloadExceedsBytes: "Les données de la trame dépassent {{p0}} octets.",
  freeTheHomeSwitchThatReadsClosedThenUnlock:
    "Dégagez le contact d’origine qui est fermé, puis déverrouillez la machine et refaites la prise d’origine.",
  freshStatus: "État à jour",
  fromFusion360CheckItsCuttersStockAndWork:
    "Depuis Fusion 360 : {{p0}}. Vérifiez ses fraises, sa matière et son origine pièce par rapport à Fusion avant d’exécuter ce programme.",
  front: "Avant",
  frontEdge: "Bord avant",
  frontLeft: "Avant gauche",
  frontLeftBottom: "Avant gauche, dessous",
  frontLeftTop: "Avant gauche, dessus",
  frontLeftV2: "avant gauche",
  frontLeftV3: "Avant gauche",
  frontRight: "Avant droit",
  frontRightBottom: "Avant droit, dessous",
  frontRightTop: "Avant droit, dessus",
  frontRightV2: "avant droit",
  frontRightV3: "Avant droit",
  frontV2: "avant",
  fusionCouldNotFinishPreparingThisProgramCheckIts:
    "Fusion n’a pas pu finir de préparer ce programme. Vérifiez ses réglages de programme NC dans Fusion 360 avant de réessayer.",
  fusionCouldNotPostThisNcProgramCheckIts:
    "Fusion n’a pas pu produire ce programme NC. Vérifiez sa configuration, ses parcours et son post-processeur dans Fusion 360.",
  fusionDidNotFinishInTimeCheckFusion360:
    "Fusion n’a pas terminé à temps. Vérifiez Fusion 360 avant de réessayer.",
  fusionDidNotRespondInTimeCheckThatOpenspindle:
    "Fusion n’a pas répondu à temps. Vérifiez qu’OpenSpindle Bridge est lancé et réessayez.",
  fusionIsBusyFinishTheActiveCommandInFusion:
    "Fusion est occupé. Terminez la commande active dans Fusion 360, puis réessayez.",
  fusionMustSupplyASafeNcFileName:
    "Fusion doit fournir un nom de fichier NC sûr.",
  fusionReturnedAnInvalidResponseRestartOpenspindleBridgeIn:
    "Fusion a renvoyé une réponse non valide. Redémarrez OpenSpindle Bridge dans Fusion et réessayez.",
  fusionReturnedDuplicateProgramIdentifiers:
    "Fusion a renvoyé des identifiants de programme en double.",
  fusionToolUnitMustBeMillimetersOrInches:
    "L’unité d’un outil Fusion doit être le millimètre ou le pouce.",
  g28IsSupportedOnlyAloneInItsBlockTo:
    "G28 n’est accepté que seul dans son bloc, pour le retour au repos après le dernier mouvement du programme.",
  g32RequiresR1BoundedXyPositiveAbIntegerIj:
    "G32 exige R1, XY bornés, A et B positifs, I et J entiers d’au moins 2 avec 10 000 points au plus, et H positif facultatif.",
  g40G49AndG80CancelCutterCompensationToolLength:
    "G40, G49 et G80 annulent la compensation de fraise, les décalages de longueur d’outil et les cycles fixes. La Z1 n’en a aucun et ne fait rien avec ces codes, mais les opérations qui les contiennent ne se combinent pas.",
  gaugeLength: "longueur de jauge",
  generateTheToolpathForBeforeRunningIt:
    "Générez le parcours de « {{p0}} » avant de l’exécuter.",
  generationCancelled: "Génération annulée.",
  gerberAndDrillFilesPlottedFromADrillPlace:
    "Les fichiers Gerber et de perçage tracés depuis une origine placée sur le coin inférieur gauche de la carte s’usinent depuis ce coin, que l’origine pièce représente alors, comme le coin avant gauche de la matière.",
  giveEachArcAfterItItsCentreAsAn:
    "Donner à chaque arc suivant son centre comme décalage depuis son début, et retirer G90.1.",
  giveEachArcTheCentreItsRadiusDescribes:
    "Donner à chaque arc le centre que son rayon décrit.",
  glbModelsMustEmbedAllGeometryAndTextures:
    "Un modèle GLB doit contenir toute sa géométrie et ses textures.",
  goTo: "Aller à",
  goToV2: "déplacement vers une position",
  gridSize: "Taille de la grille",
  group: "Groupe",
  halted: "Machine arrêtée",
  hardwood: "Bois dur",
  hardwoodFinish: "Bois dur, finition",
  hardwoodRough: "Bois dur, ébauche",
  hardwoodV2: "BOIS DUR",
  hasAMmBallButTheMachineFindsCorners:
    "{{p0}} a une bille de {{p1}} mm, mais la machine ne trouve les coins et les centres qu’avec une bille de {{p2}} à {{p3}} mm : corrigez-la dans la bibliothèque d’outils, ou attribuez une autre sonde.",
  hasANumberOutOfRange: "a un nombre hors limites",
  hasAnUnclosedComment: "a un commentaire non fermé",
  hasAnUnmatchedCommentDelimiter:
    "a un délimiteur de commentaire sans correspondance",
  hasMoreThanOneNcProgramNamedRenameOne:
    "{{p0}} a plusieurs programmes NC nommés {{p1}}. Renommez-en un dans Fusion 360.",
  hasNoBallDiameterSetItInTheTool:
    "{{p0}} n’a pas de diamètre de bille : renseignez-le dans la bibliothèque d’outils, ou attribuez une autre sonde.",
  hasNoGeneratedNcAndItsSourceIsNo:
    "« {{p0}} » n’a pas de NC généré et sa source n’est plus prise en charge. Remplacez ou retirez cette opération avant d’exécuter la plaque.",
  hasNoLimit: "{{p0}} n’a pas de limite.",
  hasNoStarterTool: "{{p0}} n’a pas d’outil de départ {{p1}}.",
  hasNoToolAssigned: "{{p0}} n’a pas d’outil attribué.",
  height: "Hauteur",
  heightMap: "Carte de hauteurs",
  heightMapAxesContainUnavailableCoordinates:
    "Les axes de la carte de hauteurs contiennent des coordonnées indisponibles.",
  heightMapAxesOrRowsAreIncomplete:
    "Les axes ou les lignes de la carte de hauteurs sont incomplets.",
  heightMapAxisCoordinatesAreNotOrdered:
    "Les coordonnées des axes de la carte de hauteurs ne sont pas dans l’ordre.",
  heightMapAxisDividerDoesNotMatchItsColumns:
    "Le séparateur d’axe de la carte de hauteurs ne correspond pas à ses colonnes.",
  heightMapContainsAnInvalidNumericValue:
    "La carte de hauteurs contient une valeur numérique non valide.",
  heightMapDimensionsAreInconsistent:
    "Les dimensions de la carte de hauteurs sont incohérentes.",
  heightMapDimensionsAreInconsistentOrExceedTheSupported:
    "Les dimensions de la carte de hauteurs sont incohérentes ou dépassent la taille de grille prise en charge.",
  heightMapProbing: "Palpage de la carte de hauteurs",
  heightMapResponseExceededItsLimitOrContainsInvalid:
    "La réponse de carte de hauteurs a dépassé sa limite ou contient du texte non valide.",
  heightMapResponseExceededItsSizeLimit:
    "La réponse de carte de hauteurs dépasse sa limite de taille.",
  heightMapResponseIsIncompleteItsAcknowledgementIsMissing:
    "La réponse de carte de hauteurs est incomplète ; son accusé de réception manque.",
  heightMapRetrievalTimedOutTheRequestWasNot:
    "La lecture de la carte de hauteurs a dépassé le délai. La demande n’a pas été renvoyée.",
  heightMapRowExceedsTheSupportedGridSize:
    "Une ligne de la carte de hauteurs dépasse la taille de grille prise en charge.",
  heightMapRowIsMalformed: "Une ligne de la carte de hauteurs est mal formée.",
  heightMapZ1Firmware: "Carte de hauteurs (firmware Z1)",
  heightV2: "hauteur",
  heightsMeasured: "Hauteurs mesurées",
  hold: "En pause",
  holderMustBeAnObject: "Le porte-outil doit être un objet.",
  holderSegment: "Segment de porte-outil {{p0}} :",
  holdsAProbeOfUnknownProfileSayWhatIt:
    "{{p0}} contient {{p1}}, une sonde de profil inconnu : précisez ce qu’elle touche dans la bibliothèque d’outils, ou attribuez une autre sonde.",
  holdsButTheDoesNotWithAProbeLike:
    "{{p0}} contient {{p1}}, mais la {{p2}} ne sait pas {{p3}} avec une telle sonde : attribuez une autre sonde, ou corrigez le profil de la sonde dans la bibliothèque d’outils.",
  holdsTextThatIsNotNcWords: "contient du texte qui n’est pas fait de mots NC",
  holdsTheProgramsStockButItHasNo3d:
    "{{p0}} tient la matière du programme, mais n’a pas de modèle 3D : la plaque ne l’a donc pas.",
  holdsTheProgramsStockButTheFixtureLibraryHas:
    "{{p0}} tient la matière du programme, mais la bibliothèque de montages n’a aucun montage de ce nom : la plaque ne l’a donc pas.",
  holdsWhichCannotProbeForThisOperationAssignA:
    "{{p0}} contient {{p1}}, qui ne peut pas palper pour cette opération : attribuez une sonde qui le peut, ou corrigez le profil de la sonde dans la bibliothèque d’outils.",
  holdsWhichIsNotAProbeAssignAProbe:
    "{{p0}} contient {{p1}}, qui n’est pas une sonde : attribuez une sonde.",
  home: "Prise d’origine",
  homeAllReportedAxesBeforeRun:
    "Faites la prise d’origine de tous les axes avant d’exécuter.",
  homeSwitchReadsClosed: "Contact d’origine fermé",
  homeSwitchReadsClosedV2: "Le contact d’origine {{p0}} est fermé",
  homeSwitchesReadClosed: "Les contacts d’origine {{p0}} sont fermés",
  homeTheActuatorBeforeOpeningTheCollet:
    "Faites la prise d’origine de l’actionneur avant d’ouvrir la pince.",
  homeTheActuatorBeforeUsingThisControl:
    "Faites la prise d’origine de l’actionneur avant d’utiliser cette commande.",
  homeTheMachineBeforeRunningAProgramItsPosition:
    "Faites la prise d’origine de la machine avant d’exécuter un programme : sa position a pu changer.",
  homeV2: "prise d’origine",
  homingFailed: "Échec de la prise d’origine",
  homingFailedAlarm2WhatTheHomeSwitchesRead:
    "Échec de la prise d’origine (alarme 2) : l’état des contacts d’origine distingue un axe bloqué d’un contact qui ne se ferme pas.",
  homingRequiresAnIdleMachineWithTheSpindleStopped:
    "La prise d’origine exige une machine au repos, la broche arrêtée.",
  howFarACutMayReachBelowTheStock:
    "Jusqu’où une coupe peut dépasser sous le bas de la matière, dans ce sur quoi elle repose.",
  howFarBelowTheStockTopACutMay:
    "Jusqu’où une coupe peut descendre sous le dessus de la matière, au total, sans compter le dépassement prévu d’une découpe.",
  howFarBelowTheTopWhichTheProbeTouches:
    "Distance sous le dessus, que la sonde touche d’abord, à laquelle elle touche les côtés.",
  howFarInTheProbeMovesOutFromWhere:
    "Distance dont la sonde s’écarte en {{p0}} de son point de départ, avant de descendre puis de revenir toucher : au-delà du côté d’un coin, ou de celui d’un bossage, ce qui demande plus de la moitié du bossage plus le rayon de la bille. Le centrage d’une poche cherche jusqu’à cette distance de chaque côté.",
  howFarTheProbeSearchesDownBeforeTheMachine:
    "Distance que la sonde cherche vers le bas avant que la machine se mette en alarme. Après un changement de sonde, ou le déplacement vers un repère, elle part près du haut de la course Z.",
  howFarTheProbeSearchesDownBeforeTheMachineV2:
    "Distance que la sonde cherche vers le bas avant que la machine se mette en alarme. Après un changement de sonde, elle part près du haut de la course Z. Le palpage Z propre à la machine, lancé depuis un repère enregistré sur une plaque dont le programme règle X et Y pièce, cherche jusqu’au Z de son râtelier d’outils.",
  howFastTheProbesLaserFollowsTheOutline:
    "Vitesse à laquelle le laser de la sonde suit le contour.",
  hss: "acier rapide",
  idle: "Au repos",
  ignore: "Ignorer",
  in: "{{k0}} dans {{k1}}",
  inKicadPutTheDrillPlaceFileOriginOn:
    "Dans KiCad, placez l’origine de perçage/placement sur le coin inférieur gauche de la carte (Placer › Origine du fichier de perçage/placement), tracez avec l’option Utiliser l’origine du fichier de perçage/placement et les fichiers de perçage depuis la même origine, puis remplacez le fichier de cette opération.",
  inKicadPutTheDrillPlaceFileOriginWhere:
    "Dans KiCad, placez l’origine de perçage/placement là où l’origine pièce se trouve par rapport à la carte (Placer › Origine du fichier de perçage/placement), tracez avec l’option Utiliser l’origine du fichier de perçage/placement et les fichiers de perçage depuis la même origine, puis remplacez le fichier de cette opération.",
  incompatibleSetup: "Montage incompatible",
  incompleteActuatorSettings: "Réglages de l’actionneur incomplets.",
  incompleteOpenspindleSetupDefinition:
    "Définition de préparation OpenSpindle incomplète.",
  innerCorner: "Coin intérieur",
  innerCornerV2: "Coin intérieur de {{p0}}",
  innerCornerWith: "Coin intérieur de {{p0}} avec {{p1}}",
  insertVBit: "Fraise en V à plaquette {{n0}}",
  insideCorner: "Coin intérieur",
  interruptedByStop: "Interrompu par l’arrêt.",
  invalidActuatorStatus: "État de l’actionneur non valide.",
  invalidCalibratedProposal: "Proposition étalonnée non valide",
  invalidCameraPerimeter: "Contour de caméra non valide",
  invalidConfigurationBlockSize: "Taille de bloc de configuration non valide.",
  invalidConfigurationFileSize:
    "Taille du fichier de configuration non valide.",
  invalidConfigurationTransferResponse:
    "Réponse de transfert de configuration non valide.",
  invalidDefinition: "définition non valide",
  invalidDeviceFrameFooter: "Fin de trame de la machine non valide.",
  invalidDeviceFrameLength: "Longueur de trame de la machine non valide.",
  invalidDeviceResponse: "Réponse de la machine non valide.",
  invalidDiscriminatorValueExpected: "Type non valide. Attendu : {{p0}}",
  invalidFileVerificationSize: "Taille de vérification du fichier non valide.",
  invalidHeightMapResponse: "Réponse de carte de hauteurs non valide.",
  invalidIdentifier: "Identifiant non valide.",
  invalidInput: "Valeur non valide",
  invalidInputExpected: "Valeur non valide : {{p0}} attendu",
  invalidInputExpectedReceived:
    "Valeur non valide : {{p0}} attendu, {{p1}} reçu",
  invalidLocalCalibration: "Étalonnage local non valide",
  invalidModelData: "Données de modèle non valides.",
  invalidNativeTool: "Outil non valide : {{p0}}",
  invalidNcProgram: "Programme NC non valide.",
  invalidNumberMustBeAMultipleOf:
    "Nombre non valide : multiple de {{p0}} attendu",
  invalidOpenspindleSetupData:
    "Données de préparation OpenSpindle non valides.",
  invalidOptionExpectedOneOf: "Choix non valide : attendu, l’un de {{p0}}",
  invalidPhotoData: "Données de photo non valides.",
  invalidPlateAssists: "Assistances de plaque non valides.",
  invalidProbeRecord: "Enregistrement de sonde non valide",
  invalidProbeSurvey: "Relevé de palpage non valide.",
  invalidSimulationMask: "Masque de simulation non valide",
  invalidStepControlEscape: "Échappement de contrôle STEP non valide.",
  invalidStepUnicodeCodePoint: "Caractère Unicode STEP non valide.",
  invalidStringMustMatchPattern:
    "Texte non valide : ne suit pas le format attendu",
  invalidTool: "Outil non valide",
  invalidToolV2: "Outil non valide.",
  invalidUploadedFileChecksumResponse:
    "Réponse de somme de contrôle du fichier envoyé non valide.",
  ironStainless: "FER/INOX",
  isABedBedsStayInPlaceWithoutA:
    "{{p0}} est un plateau : les plateaux restent en place sans verrou.",
  isABlockDeleteLine: "est une ligne à saut optionnel",
  isFromAnEarlierVersionOfOpenspindleWhichThis:
    "{{p0}} : enregistré par une version plus ancienne d’OpenSpindle, que cette version ne peut pas lire.",
  isInButTheNeedsItInT:
    "{{p0}} est en {{p1}}, mais la {{p2}} en a besoin en T{{p3}}.",
  isInProgress: "Déjà en cours : {{p0}}.",
  isLargerThan: "{{p0}} est plus grand que {{p1}}.",
  isLargerThanBytes: "{{p0}} est plus grand que {{p1}} octets.",
  isLockedSoItStaysWhereItIsNot:
    "{{p0}} : verrouillé, reste donc où il est, et non là où le programme le place.",
  isLockedUnlockItToMoveIt: "{{p0}} : verrouillé. Déverrouillez pour déplacer.",
  isLockedUnlockItToRemoveIt:
    "{{p0}} : verrouillé. Déverrouillez pour retirer.",
  isMmInTheProgramButMmInThe:
    "{{p0}} mesure {{p1}} mm dans le programme mais {{p2}} mm dans la bibliothèque de montages : vérifiez où la plaque le place.",
  isNotABed: "{{p0}} n’est pas un plateau.",
  isNotAFile: "{{p0}} n’est pas un fichier.",
  isNotAProgramYouCanRun:
    "{{p0}} n’est pas un programme que vous pouvez exécuter.",
  isNotASetting: "{{p0}} n’est pas un réglage.",
  isNotAToolLibraryObject:
    "{{p0}} n’est pas un objet de bibliothèque d’outils.",
  isNotCheckedThePlateHasNoStock:
    "« {{p0}} » n’est pas vérifié : la plaque n’a pas de matière.",
  isNotIn: "{{p0}} : {{p1}} n’est pas dans {{p2}}.",
  isNotInAReadableFormat: "{{p0}} : le format n’est pas lisible.",
  isNotInTheToolRack: "{{p0}} ({{p1}}) n’est pas dans le râtelier d’outils.",
  isNotInThisPlatesToolTable:
    "{{p0}} n’est pas dans la table d’outils de cette plaque.",
  isNotValidUtf8Json: "{{p0}} n’est pas du JSON UTF-8 valide.",
  isNotValidUtf8Text: "{{p0}} n’est pas du texte UTF-8 valide.",
  isNowWhichCannotProbeWithInTAssign:
    "{{p0}} est maintenant {{p1}}, qui ne peut pas palper avec {{p2}} en T{{p3}} : attribuez une sonde qui lui convient.",
  isRequired: "{{p0}} : valeur obligatoire.",
  isThe3dProbeSlotAssignAProbe:
    "{{p0}} est l’emplacement de la sonde 3D ; attribuez une sonde.",
  isTheProbeSlotAssignAProbe:
    "{{p0}} est l’emplacement de la sonde ; attribuez une sonde.",
  isTheSlotAssignAProbe:
    "{{p0}} est l’emplacement réservé : {{p1}} ; attribuez une sonde.",
  isUnsupported: "{{p0}} : valeur non prise en charge.",
  isUnsupportedV2: "Valeur non prise en charge.",
  isUnsupportedWhenCombiningOperationsExportPlainThreeAxis:
    "{{p0}}{{p1}} n’est pas pris en charge pour combiner des opérations. Exportez un programme NC trois axes simple, sans décalage, compensation, cycle ni sous-programme.",
  itCannotBeUsed: "Ce fichier ne peut pas être utilisé.",
  itCouldNotBePlayed: "elle n’a pas pu être lancée.",
  itCouldNotListenOn: "Il n’a pas pu écouter sur {{p0}}:{{p1}} : {{p2}}.",
  itHasNoEndOfCentralDirectoryRecord:
    "elle n’a pas de fin de répertoire central",
  itHoldsMoreThan256JsonFilesOrOf:
    "il contient plus de 256 fichiers JSON ou plus de {{p0}} de JSON.",
  itIsInvalid: "il n’est pas valide",
  itIsNoLongerOnThePlate: "Cet élément n’est plus sur la plaque.",
  itIsNotAFixtureLibrary: "ce n’est pas une bibliothèque de montages",
  itIsNotAToolAndStockLibrary:
    "ce n’est pas une bibliothèque d’outils et de matières",
  itIsNotAZipArchive: "ce n’est pas une archive zip.",
  itIsNotValid: "Ce contenu n’est pas valide.",
  itIsSmallerThanAZipFilesFixedHeader:
    "elle est plus petite que l’en-tête fixe d’un fichier zip",
  itMarksZip64FieldsButHasNoZip64Locator:
    "elle annonce des champs ZIP64 sans localisateur ZIP64",
  itUnpacksToMoreThan: "il dépasse {{p0}} une fois décompressé.",
  itWasExportedByANewerVersionOfOpenspindle:
    "Il a été exporté par une version plus récente d’OpenSpindle.",
  itWasExportedByAnEarlierVersionOfOpenspindle:
    "Il a été exporté par une version plus ancienne d’OpenSpindle, que cette version ne peut pas lire.",
  its3dModelIsUnreadable: "Son modèle 3D est illisible.",
  its3dModelIsUnreadableV2: "son modèle 3D est illisible.",
  itsAnchorsBelongToAnotherDevice:
    "Ses repères appartiennent à une autre machine.",
  itsArchiveTakesMoreThan: "son archive prend plus de {{p0}}",
  itsDataIsCorrupt: "ses données sont corrompues",
  itsDefaultBedSetupIsNotOneOfIts:
    "Sa configuration du plateau par défaut ne fait pas partie de ses configurations.",
  itsDevicesAnchorsHoldABedSetups:
    "Les repères de la machine contiennent ceux d’une configuration du plateau.",
  itsEmbeddedSetupIsInvalid:
    "Sa préparation intégrée n’est pas valide : {{p0}}",
  itsOutcomeIsUnknownCheckTheMachineBeforeReconnecting:
    "Son résultat est inconnu ; vérifiez la machine avant de vous reconnecter.",
  itsToolsAndTheirFilesTakeMoreThan:
    "ses outils et leurs fichiers prennent plus de {{p0}}",
  itsToolsTakeMoreThanOfJson: "ses outils prennent plus de {{p0}} de JSON",
  itsZip64EndOfCentralDirectoryRecordHasThe:
    "sa fin de répertoire ZIP64 a une mauvaise signature",
  jobPartOfCompleted: "Travail {{p0}} : partie {{p1}} sur {{p2}} terminée",
  jobPhasePreparing: "en préparation",
  jobPhaseUploading: "en cours d’envoi",
  jobPhaseVerifying: "en vérification",
  jobPhaseStarting: "en démarrage",
  jobPhaseRunning: "en cours",
  jobPhasePaused: "en pause",
  jobPhaseFinishing: "en cours de fin",
  jobPhaseCleaning: "en nettoyage",
  jobPhaseCompleted: "terminé",
  jobPhaseStopped: "arrêté",
  jobPhaseFailed: "échoué",
  jobPhaseUnverified: "non vérifié",
  jobPhaseLost: "perdu",
  jobPhaseChange: "Travail {{p0}} : {{k1}} → {{k2}}",
  jobPhaseChangeBecause: "Travail {{p0}} : {{k1}} → {{k2}} ({{p3}})",
  jog: "Déplacer",
  jogDistanceMustBeMm:
    "La distance de déplacement doit être entre {{p0}} et {{p1}} mm.",
  jogDistanceMustNotBe0: "La distance de déplacement ne doit pas être 0.",
  jogSpeedIsAShareOfTheMaximumAt:
    "La vitesse de déplacement est une part du maximum, 1 au plus.",
  jogSpeedMustBe:
    "La vitesse de déplacement doit être entre {{p0}} et {{p1}} %.",
  jogV2: "déplacement manuel",
  juiceGrooveBit: "Fraise à rainure à jus {{n0}}",
  keepTheProgramAsItIs: "Garder le programme tel quel.",
  kind: "type",
  lBracketThick: "Équerre en L · épaisse",
  lBracketThin: "Équerre en L · mince",
  lanDiscoveryFailed: "Échec de la recherche sur le réseau local : {{p0}}",
  laser: "Laser",
  left: "Gauche",
  leftEdge: "Bord gauche",
  leftV2: "gauche",
  lengthOffset: "correcteur de longueur",
  levelSurface: "Surface de niveau",
  liftAboveTheProbedSurfaceOnceWorkZIs:
    "Remontée au-dessus de la surface palpée une fois le Z pièce réglé.",
  limitSwitchHit: "Fin de course atteinte",
  line: "{{p0}}, ligne {{p1}} : {{p2}}",
  lineChangesToolsM6WithoutAToolNumberWhich:
    "La ligne {{p0}} change d’outil (M6) sans numéro d’outil, ce que la Z1 ignore. Choisissez d’abord l’outil avec un mot T.",
  lineExceedsTheFirmwaresByteLineLimitAfterNormalization:
    "La ligne {{p0}} dépasse la limite de {{p1}} octets par ligne du firmware après normalisation.",
  lineExportAPlainNcFileFirst:
    "La ligne {{p0}} {{p1}} ; exportez d’abord un fichier NC simple.",
  lineHasANumberOutOfRangeSoThe:
    "{{p0}}, ligne {{p1}} : un nombre est hors limites, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineHasANumberOutOfRangeSoTheV2:
    "Ligne {{p0}} : un nombre est hors limites, la machine ne peut donc pas l’exécuter telle quelle.",
  lineHasANumberOutOfRangeSoTheV3:
    "Ligne {{p0}} : un nombre est hors limites, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineHasAnUnclosedCommentSoTheMachineCannot:
    "{{p0}}, ligne {{p1}} : un commentaire n’est pas fermé, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineHasAnUnclosedCommentSoTheMachineCannotV2:
    "Ligne {{p0}} : un commentaire n’est pas fermé, la machine ne peut donc pas l’exécuter telle quelle.",
  lineHasAnUnclosedCommentSoTheMachineCannotV3:
    "Ligne {{p0}} : un commentaire n’est pas fermé, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachine:
    "{{p0}}, ligne {{p1}} : un délimiteur de commentaire est sans correspondance, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachineV2:
    "Ligne {{p0}} : un délimiteur de commentaire est sans correspondance, la machine ne peut donc pas l’exécuter telle quelle.",
  lineHasAnUnmatchedCommentDelimiterSoTheMachineV3:
    "Ligne {{p0}} : un délimiteur de commentaire est sans correspondance, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineHoldsTextThatIsNotNcWordsSo:
    "{{p0}}, ligne {{p1}} : du texte n’est pas fait de mots NC, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineHoldsTextThatIsNotNcWordsSoV2:
    "Ligne {{p0}} : du texte n’est pas fait de mots NC, la machine ne peut donc pas l’exécuter telle quelle.",
  lineHoldsTextThatIsNotNcWordsSoV3:
    "Ligne {{p0}} : du texte n’est pas fait de mots NC, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineIsABlockDeleteLineSoTheMachine:
    "{{p0}}, ligne {{p1}} : c’est une ligne à saut optionnel, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineIsABlockDeleteLineSoTheMachineV2:
    "Ligne {{p0}} : c’est une ligne à saut optionnel, la machine ne peut donc pas l’exécuter telle quelle.",
  lineIsABlockDeleteLineSoTheMachineV3:
    "Ligne {{p0}} : c’est une ligne à saut optionnel, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineIsNotASupportedPlainNcBlock:
    "La ligne {{p0}} n’est pas un bloc NC simple pris en charge.",
  lineIsNotNcTheZ1FirmwareWouldTreat:
    "La ligne {{p0}} n’est pas du NC ; le firmware de la Z1 la prendrait pour une commande de console.",
  lineOf: "Ligne {{n0}} de {{p1}}.",
  lineStartsTheSpindleWhereTheZ1WouldNot:
    "La ligne {{p0}} démarre la broche à un endroit où la Z1 ne lirait pas la vitesse du programme avec elle. Mettez son M3 ou M4 sur une ligne à part.",
  lineUsesATransportChecksumSoTheMachineCannot:
    "{{p0}}, ligne {{p1}} : une somme de contrôle de transport est présente, la machine ne peut donc pas l’exécuter telle quelle{{p2}}.",
  lineUsesATransportChecksumSoTheMachineCannotV2:
    "Ligne {{p0}} : une somme de contrôle de transport est présente, la machine ne peut donc pas l’exécuter telle quelle.",
  lineUsesATransportChecksumSoTheMachineCannotV3:
    "Ligne {{p0}} : une somme de contrôle de transport est présente, la machine ne peut donc pas l’exécuter telle quelle{{p1}}.",
  lineV2: "La ligne {{p0}} {{p1}}.",
  lineV3: "{{p0}}, ligne {{n1}}",
  lineV4: "Ligne {{n0}}",
  lineV5: "ligne {{n0}}",
  lineWhichTheZ1FirmwareSkips:
    "La ligne {{p0}} {{p1}}, ce que le firmware de la Z1 ignore.",
  linesAnd: "lignes {{n0}} et {{n1}}",
  linesAndMore: "lignes {{p0}} et {{p1}} de plus",
  linesAndMoreV2: "Lignes {{p0}} et {{p1}} de plus",
  linesAndV2: "lignes {{n0}}, {{n1}} et {{n2}}",
  linesAndV3: "Lignes {{n0}} et {{n1}}",
  linesHaveNoToolChangeBetweenThemAndMake:
    "Les lignes {{p0}} à {{p1}} n’ont aucun changement d’outil entre elles et forment un fichier de {{p2}} et {{p3}} lignes, plus que les {{p4}} Mio et {{p5}} lignes que la machine accepte à la fois. Un programme ne se découpe qu’à ses changements d’outil : découpez ce parcours dans votre FAO.",
  linesOf: "Lignes {{n0}} de {{p1}}.",
  linesTheAtLine: "{{p0}} lignes, {{p1}} à la ligne {{p2}}.",
  linesTheDeepestAtLine: "{{p0}} lignes, la plus profonde à la ligne {{p1}}.",
  linesTheFastestAtLine: "{{p0}} lignes, la plus rapide à la ligne {{p1}}.",
  linesTheFirstAtLine: "{{p0}} lignes, la première à la ligne {{p1}}.",
  linesTheSteepestAtLine: "{{p0}} lignes, la plus raide à la ligne {{p1}}.",
  loading: "Chargement",
  log: "journal",
  logV2: "Journal",
  lollipopMill: "fraise sucette",
  lollipopMillV2: "Fraise sucette",
  long: "{{n0}}, longueur {{n1}}",
  longZrn: "{{n0}}, longueur {{n1}}, ZrN",
  lowerDiameter: "diamètre inférieur",
  m400IsSupportedOnlyAloneInItsBlock:
    "M400 n’est accepté que seul dans son bloc.",
  m480NeedsItsBallDiameterDAndNonNegative:
    "M480 a besoin du diamètre de bille D et de X, Y et Z positifs ou nuls et bornés.",
  m495LevelsOneGridBoundedXyPositiveAB:
    "M495 relève une seule grille : XY bornés, A B H positifs, I J entiers d’au moins 2 avec 10 000 points au plus.",
  m495ProbesZAtBoundedXYWithIts:
    "M495 palpe Z à une position X Y bornée avec ses décalages O et F.",
  m4982ErasesTheToolDataAndWorkOffsets:
    "M498.2 efface les données d’outil et les origines pièce que la Z1 enregistre.",
  m4982ZeroesTheToolNumberTheToolLengths:
    "M498.2 remet à zéro le numéro d’outil, les longueurs d’outil et les décalages G54 que la Z1 enregistre : l’origine pièce et la référence d’outil établies par palpage sont perdues.",
  m5Hole: "Trou M5",
  m6NeedsAnExplicitToolNumberWithinThisOperation:
    "M6 a besoin d’un numéro d’outil explicite dans cette opération.",
  m851IsSupportedOnlyAloneInItsBlockWith:
    "M851 n’est accepté que seul dans son bloc, avec un S positif ou nul facultatif.",
  mIsSupportedOnlyAloneInItsBlock:
    "M{{p0}} n’est accepté que seul dans son bloc.",
  machineAlarm: "Alarme machine",
  machineAlarmV2: "Alarme machine {{p0}}",
  machineBed: "Plateau de la machine",
  machineCoordinateProbeTravelNeedsBoundedXyzCoordinates:
    "Le déplacement de la sonde en coordonnées machine exige des coordonnées XYZ bornées.",
  machineCoordinateProbeTravelRequiresTheOperationsProbeActive:
    "Le déplacement de la sonde en coordonnées machine exige la sonde de l’opération active, G21 G90 et un bloc G53 G0 explicite (G53 G1 uniquement dans un tracé de contour).",
  machineOriginRead: "Origine de la machine lue",
  machineSettings: "Réglages de la machine",
  machineState: "État de la machine",
  machineZ: "Z machine",
  machiningValuesAreExamplesNotAVerifiedToolMaterial:
    "Les valeurs d’usinage sont des exemples, pas une recette outil/matière vérifiée. Confirmez l’origine pièce, l’outillage, les dégagements et la profondeur avant d’exécuter.",
  makera3dProbe: "Sonde 3D Makera",
  makera3dWiredProbe: "Sonde filaire 3D Makera",
  makeraWiredProbe20: "Sonde filaire Makera 2.0",
  malformedStepNcProject: "Projet STEP-NC mal formé.",
  materialCutsPart:
    "{{p0}} : la fraise mord dans la pièce à la ligne {{n0}} du programme.",
  materialCutsOtherPart:
    "{{p0}} : la fraise mord dans une autre pièce, {{p1}}, à la ligne {{n0}} du programme.",
  materialLeftOver:
    "{{p0}} : il reste de la matière sur la pièce, près du dernier passage à la ligne {{n0}} du programme.",
  materialLoosePart:
    "{{p0}} : la pièce se détache à la ligne {{n0}} du programme, avant la fin de sa découpe.",
  materialLooseOtherPart:
    "{{p0}} : une autre pièce, {{p1}}, se détache à la ligne {{n0}} du programme.",
  materialLooseWaste:
    "{{p0}} : une chute se détache à la ligne {{n0}} du programme et peut bloquer la fraise.",
  materialNotCleared:
    "{{p0}} : il reste de la matière sur la pièce là où la fraise avait la place de passer, près du dernier passage à la ligne {{n0}} du programme.",
  materialUnknownTool:
    "{{p0}} : la forme de l’outil T{{n0}}, utilisé à la ligne {{n1}} du programme, est inconnue : indiquez son diamètre dans la bibliothèque d’outils.",
  materialRapid:
    "{{p0}} : un déplacement rapide traverse {{n0}} mm de matière à la ligne {{n1}} du programme.",
  materialTooDeep:
    "{{p0}} : la fraise descend {{n0}} mm sous la matière à la ligne {{n1}} du programme, plus bas que réglé.",
  matte: "Mat",
  maxCutDepth: "Profondeur de coupe maximale",
  maxCuttingFeed: "Avance de coupe maximale",
  maxDepthUnderTheStock: "Profondeur maximale sous la matière",
  maxDiameter: "diamètre maximum",
  maxPlungeRate: "Vitesse de plongée maximale",
  maximumThreadPitch: "Pas de filetage maximum",
  mb: "{{n0}} Mo",
  mdfLaminate: "MDF/stratifié",
  mdfLaminateV2: "MDF/STRATIFIÉ",
  mdfLiminate: "MDF/STRATIFIÉ",
  mdfSoftwood: "MDF/BOIS TENDRE",
  mdfWasteboard: "Martyr en MDF",
  mergedDuplicateFusionGuidRecordSPreferringMillimeterDefinitions:
    "{{p0}} GUID Fusion en double fusionnés, en préférant les définitions en millimètres.",
  message: "Message",
  metal: "Métal",
  metalBallNose: "Fraise boule pour métal {{n0}}",
  metalEngravingBit: "Fraise à graver pour métal {{n0}}",
  metalOFlute: "Fraise une dent pour métal {{n0}}",
  metalV2: "métal",
  millDrill: "Perçage à la fraise",
  missingContourCalibration: "L’étalonnage du contour manque",
  missingStepNcProjectManifest: "Le manifeste du projet STEP-NC est absent.",
  mist: "brouillard",
  modeCancelsG40G49G80: "Annulations de modes (G40, G49, G80)",
  model: "Modèle",
  modelBoundsMustNotBeInverted:
    "Les limites du modèle ne doivent pas être inversées.",
  modelFilesMustBeMbOrSmaller:
    "Un fichier de modèle doit faire {{p0}} Mo au plus.",
  modelV2: "modèle",
  modelsMustBeMbOrSmaller: "Un modèle doit faire {{p0}} Mo au plus.",
  moreLinesCannotEither: "; {{p0}} autres lignes non plus",
  moreTools: "{{n0}} outils de plus",
  mortiseCompressionEndMill: "Fraise à compression pour mortaise {{n0}}",
  motion: "Mouvements",
  mountPointIdsRepeat: "Des identifiants de points de fixation se répètent.",
  moveIntoTheStockWithG1RatherThanG0:
    "Entrez dans la matière avec G1 plutôt que G0.",
  movesOnTheSameLinesRunAsProgrammed:
    "Les mouvements des mêmes lignes s’exécutent comme programmé.",
  movesRapidlyMmBelowZ0WhereItCuts:
    "se déplace en rapide à {{p0}} mm sous Z0 là où il coupe",
  movesRapidlyMmBelowZ0WhereItCutsV2:
    "{{p0}} se déplace en rapide à {{p1}} mm sous Z0 là où il coupe.",
  movesRapidlyMmIntoTheStock:
    "se déplace en rapide à {{p0}} mm dans la matière",
  movesRapidlyMmIntoTheStockV2:
    "{{p0}} se déplace en rapide à {{p1}} mm dans la matière.",
  mustBeABundledImageOrAPngJpeg:
    "doit être une image fournie ou une URL de données PNG, JPEG ou WebP, ou inconnu.",
  mustBeABundledImageOrAPngJpegV2:
    "{{p0}} doit être une image fournie ou une URL de données PNG, JPEG ou WebP, ou inconnu.",
  mustBeABundledModelOrABinaryGltf:
    "doit être un modèle fourni ou une URL de données glTF binaire, ou inconnu.",
  mustBeABundledModelOrABinaryGltfV2:
    "{{p0}} doit être un modèle fourni ou une URL de données glTF binaire, ou inconnu.",
  mustBeAFiniteNumber: "{{p0}} doit être un nombre fini.",
  mustBeAJsonObjectOrUnknown: "doit être un objet JSON ou inconnu.",
  mustBeAJsonObjectOrUnknownV2: "{{p0}} doit être un objet JSON ou inconnu.",
  mustBeANonEmptyString: "{{p0}} : texte obligatoire.",
  mustBeANonEmptyStringV2: "Texte obligatoire.",
  mustBeANumberFromToOrLeftBlank:
    "{{p0}} doit être un nombre de {{p1}} à {{p2}}, ou laissé vide.",
  mustBeANumberFromToOrLeftBlankV2:
    "doit être un nombre de {{p0}} à {{p1}}, ou laissé vide.",
  mustBeANumberFromToOrLeftBlankV3:
    "Le nombre doit être entre {{p0}} et {{p1}}, ou laissé vide.",
  mustBeANumberFromToOrUnknown:
    "doit être un nombre de {{p0}} à {{p1}}, ou inconnu.",
  mustBeANumberFromToOrUnknownV2:
    "{{p0}} doit être un nombre de {{p1}} à {{p2}}, ou inconnu.",
  mustBeAWholeNumber: "{{p0}} : la valeur doit être un nombre entier.",
  mustBeAnArray: "{{p0}} doit être une liste.",
  mustBeAnArrayOfAtMost1000Entries:
    "{{p0}} doit être une liste de 1000 entrées au plus.",
  mustBeAnIntegerFromToOrLeftBlank:
    "{{p0}} doit être un entier de {{p1}} à {{p2}}, ou laissé vide.",
  mustBeAnIntegerFromToOrLeftBlankV2:
    "L’entier doit être entre {{p0}} et {{p1}}, ou laissé vide.",
  mustBeAnIntegerFromToOrUnknown:
    "doit être un entier de {{p0}} à {{p1}}, ou inconnu.",
  mustBeAnIntegerFromToOrUnknownV2:
    "{{p0}} doit être un entier de {{p1}} à {{p2}}, ou inconnu.",
  mustBeAnObject: "{{p0}} doit être un objet.",
  mustBeAnObjectOrUnknown: "{{p0}} doit être un objet, ou inconnu.",
  mustBeAtMostMm: "{{p0}} : la valeur doit être d’au plus {{p1}} mm.",
  mustBeFromTo: "{{p0}} : la valeur doit être entre {{p1}} et {{p2}}{{p3}}.",
  mustBeFromToV2: "{{p0}} : la valeur doit être entre {{p1}} et {{p2}} {{p3}}.",
  mustBeGreaterThan0Mm: "{{p0}} : la valeur doit être supérieure à 0 mm.",
  mustBeLeftBlankUnlessTheToolIsA:
    "{{p0}} doit rester vide sauf si l’outil est une sonde.",
  mustBeRightLeftOrLeftBlank:
    "{{p0}} doit être à droite, à gauche ou laissé vide.",
  mustBeRightLeftOrUnknown: "{{p0}} doit être à droite, à gauche ou inconnu.",
  mustBeText: "{{p0}} doit être du texte.",
  mustBeTextOrLeftBlank: "{{p0}} doit être du texte, ou laissé vide.",
  mustBeTextOrLeftBlankV2: "Le champ doit contenir du texte, ou rester vide.",
  mustBeTextOrUnknown: "{{p0}} doit être du texte, ou inconnu.",
  mustBeTrueFalseOrLeftBlank: "{{p0}} doit être vrai, faux ou laissé vide.",
  mustBeTrueFalseOrUnknown: "{{p0}} doit être vrai, faux ou inconnu.",
  mustBeTrueOrFalse: "{{p0}} doit être vrai ou faux.",
  mustBeUnique: "{{p0}} doit être unique.",
  mustBeUniqueV2: "La valeur doit être unique.",
  mustBeUnknownUnlessTheToolIsAProbe:
    "{{p0}} doit rester inconnu sauf si l’outil est une sonde.",
  mustBeZOrXyz: "{{p0}} doit être z ou xyz.",
  mustContainAtMost1000Entries: "{{p0}} doit contenir 1000 entrées au plus.",
  n1ChosenEdgeIsOfSomethingThePlateNo:
    "1 bord choisi appartient à un élément que la plaque n’a plus sur son plateau, ou qui n’est plus à plat : retirez-le.",
  n1Field: "1 champ",
  n1FixtureModelIsNotInYourModelsLibrary:
    "1 modèle de montage n’est pas dans votre bibliothèque de modèles : le projet ne le contient donc pas.",
  n1MmStepEnd: "Cran de 1 mm, extrémité",
  n1MmStepSide: "Cran de 1 mm, côté",
  n1MoreLineCannotEither: "; 1 autre ligne non plus",
  n1MoreTool: "1 outil de plus",
  n1Placement: "1 placement",
  n1Point: "1 point",
  n1SuppressedPath: "1 parcours supprimé",
  n35MmStepEnd: "Cran de 3,5 mm, extrémité",
  n35MmStepSide: "Cran de 3,5 mm, côté",
  n3dProbe: "sonde 3D",
  n3dProbing: "Palpage 3D",
  n3dProbingAfterTheProbeGrid: "Palpage 3D après la grille de palpage",
  n3dProbingAnchorsRead: "Repères du palpage 3D lus",
  n3dProbingStartAboveWhatIsUnderIt:
    "Départ du palpage 3D au-dessus de ce qui se trouve dessous",
  n3dProbingWasSetForAMmBallIt:
    "Le palpage 3D était réglé pour une bille de {{p0}} mm ; il prend maintenant la bille de la sonde en T{{p1}}, qui ne contient aucune sonde de la bibliothèque d’outils : attribuez la sonde que vous utilisez.",
  n3dProbingWasSetForAMmBallItV2:
    "Le palpage 3D était réglé pour une bille de {{p0}} mm ; il prend maintenant la bille de la sonde en T{{p1}}, {{p2}}, dont la bille n’est pas réglée : attribuez la sonde que vous utilisez, ou réglez sa bille dans la bibliothèque d’outils.",
  n3dProbingWasSetForAMmBallItV3:
    "Le palpage 3D était réglé pour une bille de {{p0}} mm ; il prend maintenant la bille de la sonde en T{{p1}}, {{p2}} ({{p3}} mm) : attribuez la sonde que vous utilisez, ou corrigez sa bille dans la bibliothèque d’outils.",
  n3dProbingZ1Routines: "Palpage 3D (cycles de la Z1)",
  n3dTouchProbeWithIts18ShankFitted:
    "Sonde 3D avec sa queue 1/8″ montée et une bille de rubis Ø2 mm sur un stylet M2. Le firmware de la Z1 la sélectionne comme T9999.",
  n3dViewUnavailable: "Vue 3D indisponible.",
  n4thAxisModule: "Module 4e axe",
  name: "nom",
  nameTheAnchorsToStore: "Nommez les repères à enregistrer.",
  ncContainsUnsupportedControlCharacters:
    "Le NC contient des caractères de contrôle non pris en charge.",
  ncFile: "Fichier NC",
  ncProgram: "Programme NC",
  ncProgramV2: "programme NC",
  ncSourceContainsAnUnsupportedControlCharacter:
    "La source NC contient un caractère de contrôle non pris en charge.",
  next: "Suivant",
  no2dCanvasToDecodeThePhotoIn: "Impossible de décoder la photo.",
  noActuatorFaultToClear: "Aucun défaut de l’actionneur à effacer.",
  noCommandWasRetried: "Aucune commande n’a été renvoyée.",
  noFixtureUsesTheModel: "Aucun montage n’utilise le modèle « {{p0}} ».",
  noFreshCameraSurvey: "Aucun relevé récent de la caméra",
  noHeightMapFromEarlierProbing:
    "Aucune carte de hauteurs d’un palpage précédent",
  noHeightStandsOutFromTheFittedSurfaceBy:
    "Aucune hauteur ne s’écarte de la surface ajustée de plus que le bruit de la sonde.",
  noLongerHasTheNcProgramInFusion360:
    "{{p0}} n’a plus le programme NC {{p1}} dans Fusion 360.",
  noLongerHasWhichThisOperationIsImportIt:
    "{{p0}} ne contient plus {{p1}}, dont cette opération est issue. Importez-le de nouveau.",
  noMatchingReviewableOperation: "Aucune opération correspondante à vérifier",
  noMovesAreCheckedThePlateHasNoProgram:
    "Aucun mouvement n’est vérifié : la plaque n’a pas de programme.",
  noMovesAreCheckedThePlateHasNoStock:
    "Aucun mouvement n’est vérifié : la plaque n’a pas de matière et rien ne coupe.",
  noOperationInProgress: "Aucune opération en cours",
  noOutliers: "Aucune valeur aberrante",
  noProgramRunning: "Aucun programme en cours",
  noProgramUnderReset: "Aucun programme pendant la réinitialisation",
  noToolWasFoundWhereOneWasExpectedCheck:
    "Aucun outil n’a été trouvé là où il en fallait un. Vérifiez le râtelier d’outils.",
  nonAsciiCharacterOutsideAStepEscape:
    "Caractère non ASCII en dehors d’un échappement STEP.",
  none: "Aucun",
  nonoptional: "valeur obligatoire",
  notHomed: "Prise d’origine non faite",
  notStarted: "non démarré",
  nothingTheMachineCutsChanges: "Rien ne change dans ce que la machine coupe.",
  nothingTheMachineDoesChanges: "Rien ne change dans ce que fait la machine.",
  nothingToTraceTraceEdgesOfTheStockOr:
    "Rien à tracer : {{p0}} Tracez plutôt les bords de la matière ou des montages.",
  null: "vide",
  number: "nombre",
  oFlute: "Fraise une dent {{n0}}",
  object: "objet",
  ofHasNoMeasuredHeight: "{{p0}} sur {{p1}} n’a pas de hauteur mesurée.",
  ofHaveNoMeasuredHeight: "{{p0}} sur {{p1}} n’ont pas de hauteur mesurée.",
  ofItsEmbeddedSetupLeftOutWhichThisVersion:
    "{{p0}} de sa préparation intégrée, que cette version d’OpenSpindle n’utilise pas : non repris ({{p2}}).",
  ofNoLongerMatchAPathOfItsToolpath:
    "{{p0}} de {{p1}} ne correspondent plus à un parcours de son parcours d’outil, qui coupe maintenant ailleurs. Vérifiez quels parcours sont supprimés.",
  ofNoLongerMatchesAPathOfItsToolpath:
    "{{p0}} de {{p1}} ne correspond plus à un parcours de son parcours d’outil, qui coupe maintenant ailleurs. Vérifiez quels parcours sont supprimés.",
  offset: "{{p0}} (position {{p1}})",
  onceItsCauseIsFixedResetTheMachineTo:
    "Une fois la cause corrigée, réinitialisez la machine pour effacer l’alarme.",
  onceItsCauseIsFixedSwitchTheMachineOff:
    "Une fois la cause corrigée, éteignez puis rallumez la machine pour effacer l’alarme.",
  onceItsCauseIsFixedUnlockTheMachineAnd:
    "Une fois la cause corrigée, déverrouillez la machine, puis faites sa prise d’origine avant d’exécuter.",
  onlyAProbeFillsAProbeSlotT0And:
    "Seule une sonde occupe un emplacement de sonde : T0, et celui de la sonde 3D.",
  onlyFilesCanBeLinked:
    "Seuls les fichiers de ce type peuvent être liés : {{p0}}.",
  onlyGltf20ModelsAreSupported:
    "Seuls les modèles glTF 2.0 sont pris en charge.",
  onlyPlainNcWordsCanBeCombinedMacrosChecksums:
    "Seuls des mots NC simples peuvent être combinés ; les macros, sommes de contrôle et structures de contrôle ne sont pas prises en charge.",
  onlyTheOpenspindleAppMayDoThis:
    "Seule l’application OpenSpindle peut faire cela.",
  onlyTheSimulatorTakesABed: "Seul le simulateur accepte un plateau.",
  openInFusion360ToUpdateThisOperationFrom:
    "Ouvrez {{p0}} dans Fusion 360 pour mettre à jour cette opération depuis son programme NC {{p1}}.",
  opened: "{{p0}} est ouvert.",
  openspindleBridgeCouldNotCompleteTheRequestCheckFusion:
    "OpenSpindle Bridge n’a pas pu traiter la demande. Vérifiez Fusion 360, puis réessayez.",
  openspindleFailedToStart: "OpenSpindle n’a pas pu démarrer",
  openspindleProject: "Projet OpenSpindle",
  openspindleProjectStpnc: "Projet OpenSpindle.stpnc",
  openspindleRanIntoAnError: "OpenSpindle a rencontré une erreur",
  openspindleRunsOnlyAsItsDesktopApp:
    "OpenSpindle ne fonctionne que sous forme d’application de bureau.",
  openspindleSetupDataExceedsItsLimit:
    "Les données de préparation OpenSpindle dépassent leur limite.",
  openspindleSetupDataIsCorrupted:
    "Les données de préparation OpenSpindle sont corrompues.",
  openspindlesMachineProcessIsNotRunning:
    "Le processus d’OpenSpindle qui parle à la machine n’est pas lancé.",
  openspindlesMachineProcessStoppedExitCodeWhichEndedThe:
    "Le processus d’OpenSpindle qui parle à la machine s’est arrêté (code de sortie {{p0}}), ce qui a coupé la connexion. Un programme en cours continue de s’exécuter sur la machine : reconnectez-vous pour le suivre ou l’arrêter.",
  openspindlesMachineProcessStoppedTimesWithinAMinuteExit:
    "Le processus d’OpenSpindle qui parle à la machine s’est arrêté {{p0}} fois en une minute (code de sortie {{p1}}) et n’a pas été relancé. Un programme en cours continue de s’exécuter sur la machine : redémarrez OpenSpindle pour vous reconnecter.",
  openspindlesMachineProcessStoppedWhichEndedTheConnectionA:
    "Le processus d’OpenSpindle qui parle à la machine s’est arrêté, ce qui a coupé la connexion. Un programme en cours continue de s’exécuter sur la machine.",
  operation: "Opération",
  operationBindsMoreThanOnce:
    "L’opération « {{p0}} » associe {{p1}} plusieurs fois.",
  operationBindsToNumberedToolsBindNumberedEntriesAnd:
    "L’opération « {{p0}} » associe {{p1}} à {{p2}} : un outil numéroté s’associe à une entrée numérotée, et l’outil du programme à l’outil du programme.",
  operationBindsToWhichIsNotInTheTool:
    "L’opération « {{p0}} » associe {{p1}} à {{p2}}, absent de la table d’outils.",
  operationIdAppearsMoreThanOnce:
    "L’identifiant d’opération « {{p0}} » apparaît plusieurs fois.",
  operationV2: "opération",
  operations: "Opérations",
  optionalBlocksCannotBeCombinedSafely:
    "Les blocs optionnels ne peuvent pas être combinés sans risque.",
  optionalPauseM1: "Pause facultative (M1)",
  orFileName: "{{p0}} ou {{p1}}",
  outerCorner: "Coin extérieur",
  outlineAtTheWorkOrigin: "Contour à l’origine pièce",
  outlineBeforeMachining: "Contour avant l’usinage",
  outlineOnTheStock: "Contour sur la matière",
  outlineTrace: "Tracé du contour",
  outsideCameraReferences: "En dehors des références de la caméra",
  outsideCorner: "Coin extérieur",
  overallLength: "Longueur totale",
  overrideMustBeAWholePercentage:
    "La correction doit être un pourcentage entier.",
  overrideMustBeAnIntegerFromToPercent:
    "La correction doit être un entier entre {{p0}} et {{p1}} %.",
  overridesRequireAnIdleRunningOrPausedMachine:
    "Les corrections exigent une machine au repos, en cours d’exécution ou en pause.",
  partOf: "partie {{n0}} sur {{n1}}",
  partOfDidNotStart: "La partie {{p0}} sur {{p1}} n’a pas démarré : {{p2}}",
  pathControlMustBeG61G611OrG64:
    "Le contrôle de trajectoire doit être G61, G61.1 ou G64 avec P et Q positifs ou nuls facultatifs, seul dans son bloc.",
  pathsLeftToCut: "Il reste des parcours à couper",
  pause: "Pause",
  pauseM0: "Pause (M0)",
  pauseRequiresARunningProgram: "La pause exige un programme en cours.",
  pauseV2: "pause",
  pcb2gcodeAtFoundAutomatically:
    "pcb2gcode {{p0}} dans {{p1}}, trouvé automatiquement",
  pcbFile: "Fichier PCB",
  pcbFileV2: "fichier PCB",
  pcbOnTheStock: "PCB sur la matière",
  pcbPlottedFromItsBottomLeftCorner:
    "PCB tracé depuis son coin inférieur gauche",
  peakToValleyDeviationFromAPlaneIsMm:
    "L’écart entre le point le plus haut et le plus bas par rapport à un plan est de {{p0}} mm, plus que {{p1}} mm. Vérifiez que la matière est bien à plat.",
  peakToValleyDeviationFromAPlaneIsMmV2:
    "L’écart entre le point le plus haut et le plus bas par rapport à un plan est de {{p0}} mm, dans la limite de {{p1}} mm.",
  placements: "{{n0}} placements",
  planesUnitsAndModes: "Plans, unités et modes",
  plastic: "Plastique",
  plasticAcrylic: "PLASTIQUE/ACRYLIQUE",
  plasticV2: "plastique",
  plasticV3: "PLASTIQUE",
  plate: "Plaque",
  plateAnchorsBelongToAnotherDevice:
    "Les repères de la plaque appartiennent à une autre machine.",
  plateIdAppearsMoreThanOnceInThisVersion:
    "La plaque « {{p0}} » apparaît plusieurs fois dans cette version.",
  plateSettingsAndEditableOperationsExceedThe32Mib:
    "Les réglages de la plaque et ses opérations modifiables dépassent la limite de 32 Mio.",
  plateV2: "plaque",
  plateV3: "Plaque {{n0}}",
  playsAFileOnTheZ1OutsideRun:
    "lance un fichier sur la Z1 sans passer par Exécuter",
  playsAFileOnTheZ1OutsideRunV2:
    "{{p0}} lance un fichier sur la Z1 sans passer par Exécuter.",
  plungeAtMmMinOrSlowerOrRampIn:
    "Plongez à {{p0}} mm/min au plus, ou entrez en rampe.",
  plungesAtUpToMmMinOverTheMm:
    "plonge jusqu’à {{p0}} mm/min, au-delà de la limite de {{p1}} mm/min",
  plungesAtUpToMmMinOverTheMmV2:
    "{{p0}} plonge jusqu’à {{p1}} mm/min, au-delà de la limite de {{p2}} mm/min.",
  pocketCenter: "Centre de poche",
  pointAngle: "angle de pointe",
  points: "{{n0}} points",
  powerJobLost:
    "La connexion a été perdue pendant un travail : la machine bouge peut-être encore, broche allumée. Regardez-la par une caméra avant de couper son courant.",
  powerNotConnected:
    "OpenSpindle n’est pas connecté à la machine et ne peut pas savoir si elle bouge. Regardez-la par une caméra avant de couper son courant.",
  powerSimulator:
    "OpenSpindle est connecté au simulateur et ne peut pas savoir si la vraie machine bouge. Regardez-la par une caméra avant de couper son courant.",
  powerStopUnconfirmed:
    "La machine n’a pas confirmé le dernier Arrêter et bouge peut-être encore. Regardez-la par une caméra avant de couper son courant.",
  powerNoStatus:
    "La machine ne donne plus son état et bouge peut-être encore. Regardez-la par une caméra avant de couper son courant.",
  powerJob:
    "Un travail est en cours. Utilisez d’abord Arrêter : couper le courant maintenant pourrait abîmer l’outil, la sonde ou la pièce.",
  powerOperation:
    "Une opération est en cours sur la machine. Attendez sa fin ou utilisez Arrêter avant de couper son courant.",
  powerSpindle:
    "La broche tourne. Arrêtez-la avant de couper le courant de la machine.",
  powerMoving:
    "La machine bouge. Utilisez Arrêter avant de couper son courant.",
  powerWaiting:
    "La machine est en pause au milieu de son travail. Utilisez Arrêter avant de couper son courant.",
  powerServerAnswer:
    "La réponse du serveur n’est pas celle de Home Assistant. Vérifiez son adresse.",
  powerRedirect:
    "Le serveur renvoie vers une autre adresse, qu’OpenSpindle ne suit pas pour protéger le jeton d’accès. Saisissez l’adresse vers laquelle il renvoie.",
  powerTokenRefused:
    "Home Assistant a refusé le jeton d’accès. Saisissez-en un autre dans Réglages › Alimentation.",
  powerOutletUnknown:
    "Home Assistant ne connaît pas cette prise. Choisissez-la à nouveau dans Réglages › Alimentation.",
  powerServerFailed:
    "Home Assistant n’a pas pu répondre à la demande. Vérifiez qu’il fonctionne.",
  powerServerLate: "Home Assistant n’a pas répondu à temps.",
  powerServerUnreachable:
    "Home Assistant est injoignable. Vérifiez son adresse et le réseau.",
  powerChangeLate: "La prise n’a pas signalé le changement à temps.",
  powerAddressInvalid:
    "Saisissez l’adresse du serveur, comme http://homeassistant.local:8123.",
  powerTokenMissing:
    "Saisissez le jeton d’accès de ce serveur dans Réglages › Alimentation.",
  powerLeftOffActive:
    "Le dernier redémarrage a peut-être laissé la machine éteinte. Rallumez-la d’abord, ou confirmez que cet avertissement peut disparaître.",
  powerRestartNotRecorded:
    "OpenSpindle n’a pas pu écrire sur le disque de cet ordinateur, ce qu’exige un redémarrage au cas où il serait interrompu. Libérez de l’espace, ou éteignez la machine, puis rallumez-la.",
  powerBusy: "La prise est en cours de changement. Attendez la fin.",
  supervisionAddress:
    "Saisissez l’adresse complète du serveur de surveillance, commençant par http:// ou https://.",
  supervisionToken: "Saisissez le jeton d’accès du serveur de surveillance.",
  supervisionBusy: "Les réglages sont en cours d’enregistrement.",
  powerNotConfigured:
    "Choisissez la prise de la machine dans Réglages › Alimentation.",
  postProcessor: "Post-processeur",
  prepare: "Préparation de {{p0}}",
  preparingProgramsHasEnded: "La préparation des programmes a pris fin.",
  preparingTheProgramStoppedExitCode:
    "La préparation du programme s’est arrêtée (code de sortie {{p0}}).",
  preset: "Préréglage {{p0}}",
  presetV2: "Préréglage {{n0}} : {{p1}}",
  previous: "Précédent",
  privatePosixProbeDirectoryRequired:
    "Un dossier de sonde privé est nécessaire",
  probe: "sonde",
  probeAHeightGrid: "palper une grille de hauteurs",
  probeAHeightGridOnTheStockSurfaceThe:
    "Palper une grille de hauteurs sur la surface de la matière ; la machine corrige les coupes suivantes en conséquence.",
  probeBlocksNeedExplicitUniqueSupportedFields:
    "Les blocs de palpage exigent des champs explicites, uniques et pris en charge.",
  probeChanged: "La sonde a changé",
  probeDepth: "Profondeur de palpage",
  probeDirectoryMustBePrivateAndOwnerOnly:
    "Le dossier de la sonde doit être privé et réservé à son propriétaire",
  probeGridAnchorsRead: "Repères de la grille de palpage lus",
  probeGridOnTheStock: "Grille de palpage sur la matière",
  probeGridStockSize: "Taille de la matière pour la grille de palpage",
  probeGridWithinTheStockSize: "Grille de palpage dans la taille de la matière",
  probeInItsSlot: "Sonde à sa place",
  probeNotReady: "Sonde non prête",
  probeOnlyInItsSlot: "Sonde uniquement à sa place",
  probeScan: "Balayage de la sonde",
  probeSetupCommandsAreSupportedOnlyInProbingOperations:
    "Les commandes de préparation de la sonde ne sont acceptées que dans les opérations de palpage, leur sonde active.",
  probeTheStocksTopSurfaceAndSetWorkZ:
    "Palper le dessus de la matière et y régler le Z pièce.",
  probeTravel: "Course de la sonde",
  probeV2: "Sonde",
  probing: "Palpage",
  probingAnchorsLoaded: "Repères de palpage chargés",
  probingAnchorsRead: "Repères de palpage lus",
  probingAnchorsUnchanged: "Repères de palpage inchangés",
  probingFailed: "Échec du palpage",
  programEnd: "Fin du programme",
  programFlow: "Déroulement du programme",
  programNotes: "Notes du programme",
  programPreparation: "Préparation du programme",
  programProgressDisappearedWithoutTheMachinesCompletionReportCheck:
    "Le suivi du programme a disparu sans que la machine signale la fin. Vérifiez la machine.",
  programSetup: "Préparation du programme",
  projectAnchorsBelongToAnotherDevice:
    "Les repères du projet appartiennent à une autre machine.",
  projectTextContainsAnUnpairedUnicodeSurrogate:
    "Le texte du projet contient un caractère Unicode incomplet.",
  protocolTrace: "Trace du protocole",
  protocolTraceV2: "trace du protocole",
  putsTheZ1IntoFirmwareUpdateMode:
    "met la Z1 en mode de mise à jour du firmware",
  putsTheZ1IntoFirmwareUpdateModeV2:
    "{{p0}} met la Z1 en mode de mise à jour du firmware.",
  questionOf: "Question {{n0}} sur {{n1}}",
  questionnaireProgress: "Avancement des questions",
  rackSlotOverlaps: "L’emplacement {{p0}} du râtelier chevauche {{p1}}.",
  radiusMill: "fraise à arrondir",
  radiusMillV2: "Fraise à arrondir",
  rampAngle: "angle de rampe",
  rapidMoveIntoTheStock: "Déplacement rapide dans la matière",
  reachesBeyondTheStock: "{{p0}} dépasse de la matière.",
  reachesBeyondTheStockMmFromTheWorkOrigin:
    "{{p0}} dépasse de la matière : {{p1}} mm depuis l’origine pièce, alors que la matière est à {{p2}}.",
  reachesMmLeftOfOrBelowItsOriginSo:
    "{{p0}} atteint {{p1}} mm, à gauche ou en dessous de son origine : son origine de perçage/placement n’est donc pas sur le coin inférieur gauche de la carte.",
  readAgain: "Relire",
  readAnchors: "Lire les repères",
  readSwitches: "Lire les contacts",
  readTheAnchorsToSeeWhatTheDeviceStores:
    "{{p0}} Lisez les repères pour voir ce que la machine enregistre.",
  readTheAnchorsToSeeWhatTheDeviceStoresV2:
    "Lisez les repères pour voir ce que la machine enregistre.",
  readTheSwitchesAwayFromHomeEveryHomeSwitch:
    "Lisez les contacts : loin de l’origine, tous les contacts d’origine doivent être ouverts.",
  readingAnchors: "Lecture des repères",
  readingConfiguration: "Lecture de la configuration",
  readingSwitches: "Lecture des contacts",
  readingTheDevicesClockTimedOut:
    "La lecture de l’horloge de la machine a dépassé le délai.",
  readingTheHeightMap: "Lecture de la carte de hauteurs",
  readingTheSwitchesTimedOutItWasNotRetried:
    "La lecture des contacts a dépassé le délai. Elle n’a pas été renvoyée.",
  readsWaitForTheProgram: "Les lectures attendent la fin du programme",
  readsWhenTheRunningProgramEnds:
    "La lecture se fera à la fin du programme en cours.",
  reamer: "alésoir",
  reamerV2: "Alésoir",
  recommended: "Recommandé",
  recoveryCopy: "Copie de récupération",
  recoveryCopyV2: "copie de récupération",
  rectangularProbingRequiresAHeightMapOperationActiveT0:
    "Le palpage rectangulaire exige une opération de carte de hauteurs, T0 actif, la broche arrêtée et G21 G90.",
  refreshControllerStatus: "Actualisez l’état de la machine",
  refusingToExportAnInvalidPlate:
    "Export refusé, la plaque n’est pas valide : {{p0}}",
  refusingToSaveAnInvalidProject:
    "Enregistrement refusé, le projet n’est pas valide : {{p0}}",
  relativeArcCentresG911: "Centres d’arc relatifs (G91.1)",
  releaseItThenUnlockTheMachineAndHomeIt:
    "Relâchez-le, puis déverrouillez la machine et faites sa prise d’origine.",
  releaseItToMoveTheMachineAgain:
    "Relâchez-le pour que la machine puisse de nouveau bouger.",
  releaseTheMachineEmergencyStopFirst:
    "Relâchez d’abord l’arrêt d’urgence de la machine.",
  reloadThePage: "Recharger la page",
  reloadsTheSettingsTheZ1Stores: "recharge les réglages enregistrés par la Z1",
  reloadsTheSettingsTheZ1StoresV2:
    "{{p0}} recharge les réglages enregistrés par la Z1.",
  removeControlCharacters: "Retirez les caractères de contrôle.",
  removeControlCharactersFromTheConfiguration:
    "Retirez les caractères de contrôle de la configuration.",
  removeTheCommand: "Retirer la commande",
  removeTheCommands: "Retirer les commandes",
  renamesAFileOnTheZ1sStorage: "renomme un fichier de la mémoire de la Z1",
  renamesAFileOnTheZ1sStorageV2:
    "{{p0}} renomme un fichier de la mémoire de la Z1.",
  repeatedWordsAreAmbiguous: "Les mots {{p0}} répétés sont ambigus.",
  replaceRWithIJAndK: "Remplacer R par I, J et K",
  replaceWithM3: "Remplacer par M3",
  report: "Signaler…",
  reportedByTheDevice: "Communiqué par la machine",
  reset: "Réinitialiser",
  resetRebootsTheControllerItRecoversFromAnyMachine:
    "Réinitialiser redémarre la machine : cela la sort de n’importe quel état, mais jamais pendant un programme, qu’il faut arrêter.",
  resetRequested: "Réinitialisation demandée",
  restarting: "Redémarrage",
  resume: "Reprendre",
  resumeRequiresAPausedProgram: "La reprise exige un programme en pause.",
  resumeV2: "reprise",
  reviewSetupAndSupplyUnboundLocalMeasurements:
    "Vérifiez la préparation et fournissez les mesures locales manquantes",
  reviewWithdrawn: "Vérification retirée",
  reviewWithdrawnOrAlreadyUsed: "Vérification retirée ou déjà utilisée",
  right: "Droite",
  rightEdge: "Bord droit",
  rightV2: "droite",
  roughingEndMill: "Fraise d’ébauche {{n0}}",
  roundNoseBit: "Fraise à bout rond {{n0}}",
  roundOverBit: "Fraise à arrondir {{n0}}",
  rowColumn: "ligne {{n0}}, colonne {{n1}}",
  rpm: "tr/min",
  rpmV2: "{{n0}} tr/min",
  runMachinesAPlateSoThereMustBeOne:
    "Exécuter usine une plaque : il en faut donc une.",
  runPreparationTimedOutNothingWasRetriedCheckThe:
    "La préparation de l’exécution a dépassé le délai. Rien n’a été renvoyé ; vérifiez la machine avant de vous reconnecter.",
  runRequiresAnIdleMachineWithNoActiveProgram:
    "Exécuter exige une machine au repos, sans programme en cours.",
  runRequiresTheDeviceToReportMillingMode:
    "Exécuter exige que la machine signale le mode fraisage.",
  runSupportsAtMostSourceLines:
    "Exécuter prend en charge au plus {{p0}} lignes source.",
  runSupportsNcProgramsUpToMib:
    "Exécuter prend en charge les programmes NC de {{p0}} Mio au plus.",
  runsAfterMachiningOperationsMoveItBeforeThemTo:
    "{{p0}} s’exécute après des opérations d’usinage. Déplacez-la avant elles pour vérifier d’abord le contour.",
  runsBeforeSetsWorkXAndYSoIt:
    "{{p0}} s’exécute avant que {{p1}} ne règle X et Y pièce : elle trace donc l’ancienne origine pièce de la machine, pas l’endroit où vont les coupes. Utilisez Lire les repères pour que le programme règle d’abord l’origine pièce, ou déplacez-la après {{p2}}.",
  sDataRunsPastTheEndOfTheFile:
    "les données de {{p0}} dépassent la fin du fichier",
  sDecompressedSizeDoesNotMatchItsDeclaredSize:
    "la taille décompressée de {{p0}} ne correspond pas à sa taille déclarée.",
  sLocalFileHeaderHasTheWrongSignature:
    "l’en-tête local de {{p0}} a une mauvaise signature",
  sMovesAreNotCheckedItsProblemsKeepIt:
    "Les mouvements de {{p0}} ne sont pas vérifiés : ses problèmes l’excluent du programme.",
  sStoredSizeDoesNotMatchItsDeclaredSize:
    "la taille enregistrée de {{p0}} ne correspond pas à sa taille déclarée.",
  sample: "Exemple",
  saveFailed: "Échec de l’enregistrement.",
  saved: "{{p0}} est enregistré.",
  savingConfiguration: "Enregistrement de la configuration",
  screwHole: "Trou de vis",
  screwShank: "la tige d’une vis",
  sdCardError: "Erreur de carte SD",
  segmentMustBeAnObject: "Un segment de {{p0}} doit être un objet.",
  segmentsMustBeAnArray: "{{p0}}.segments doit être un tableau.",
  selectASingleAnchoredOutsideCornerOnAClear:
    "Choisissez un seul coin extérieur, depuis un repère, sur un brut rectangulaire dégagé",
  selectAToolWithTAndM6BeforeMachining:
    "Choisissez un outil avec T et M6 avant d’usiner dans chaque opération.",
  selectAnAnchor: "Choisissez un repère.",
  selectAnAnchorSnapshotForThisPlatesDevice:
    "Choisissez des repères enregistrés pour la machine de cette plaque.",
  selectG0G1G2OrG3BeforeCoordinatesIn:
    "Choisissez G0, G1, G2 ou G3 avant les coordonnées dans chaque opération.",
  selectedPlate: "plaque sélectionnée",
  sendOneLineAtATime: "Envoyez une ligne à la fois.",
  sentWithoutADescription: "Envoyé sans description.",
  setFeedWithFBeforeCuttingInEachOperation:
    "Réglez l’avance avec F avant de couper dans chaque opération.",
  setSWhereTheSpindleStarts: "Mettre S{{p0}} là où la broche démarre.",
  setSpindleSpeedWithSBeforeStartingItIn:
    "Réglez la vitesse de broche avec S avant de la démarrer dans chaque opération.",
  setTheSpeedWithSWhereStartsTheSpindle:
    "Réglez la vitesse avec S là où {{p0}} démarre la broche.",
  setTool: "Définir l’outil",
  setToolV2: "déclaration de l’outil",
  setWorkOrigin: "Régler l’origine pièce",
  setWorkOriginV2: "réglage de l’origine pièce",
  setWorkPosition: "Régler la position pièce",
  setWorkPositionV2: "réglage de la position pièce",
  setWorkZero: "Régler le zéro pièce",
  setWorkZeroV2: "mise à zéro de l’origine pièce",
  settingTheClock: "Réglage de l’horloge",
  settingTheToolRequiresAnIdleMachineWithNo:
    "Définir l’outil exige une machine au repos, sans programme en cours.",
  settingWorkZRequiresATouchOffOperationThat:
    "Régler le Z pièce exige une opération de mesure par contact qui a touché la surface avec T0 ou T9999 actif, et G21 G90.",
  shaftMustBeAnObject: "La queue doit être un objet.",
  shaftSegment: "Segment de queue {{p0}} :",
  shank: "{{n0}}, queue {{n1}}",
  shankDiameter: "diamètre de queue",
  shankFlutes: "{{n0}}, queue {{n1}}, {{n2}} goujures",
  shankLong: "{{n0}}, queue {{n1}}, longueur {{n2}}",
  shortBaseline: "Base de mesure trop courte",
  shoulderDiameter: "diamètre d’épaulement",
  shoulderLength: "longueur d’épaulement",
  showHeightMap: "Afficher la carte de hauteurs",
  sidebar: "Panneau latéral",
  simulatedBed: "Plateau simulé",
  skip: "Passer",
  skippedFusionToolAlreadyInTheLibrary:
    "{{p0}} outil Fusion déjà dans la bibliothèque a été ignoré.",
  skippedFusionToolsAlreadyInTheLibrary:
    "{{p0}} outils Fusion déjà dans la bibliothèque ont été ignorés.",
  skippedUnchangedToolAlreadyInTheLibrary:
    "{{p0}} outil inchangé déjà dans la bibliothèque a été ignoré.",
  skippedUnchangedToolsAlreadyInTheLibrary:
    "{{p0}} outils inchangés déjà dans la bibliothèque ont été ignorés.",
  sleep: "En veille",
  slotCenter: "Centre de la rainure",
  slotEnd: "Extrémité de la rainure",
  slotMill: "fraise à rainurer",
  slotMillV2: "Fraise à rainurer",
  softLimit: "Limite logicielle",
  softWoodAndPlastic: "Bois tendre et plastique",
  softwood: "Bois tendre",
  softwoodFinish: "Bois tendre, finition",
  softwoodRough: "Bois tendre, ébauche",
  softwoodV2: "BOIS TENDRE",
  solderMaskRemovalBit: "Fraise à retirer le vernis épargne {{n0}}",
  somethingToStop: "Quelque chose à arrêter",
  somethingWentWrong: "Une erreur s’est produite",
  sourceFile: "fichier source",
  spetoolDefault: "Réglage SpeTool",
  spindleAlarm: "Alarme de broche",
  spindleAndTools: "Broche et outils",
  spindleOverheated: "Broche en surchauffe",
  spindleOverride: "Correction de vitesse de broche",
  spindleOverrideV2: "correction de broche",
  spindleReverseM4: "Broche en sens inverse (M4)",
  spindleSpeedCannotBeNegative:
    "La vitesse de broche ne peut pas être négative.",
  spindleSpeedNotSet: "Vitesse de broche non réglée",
  spindleStalled: "Broche bloquée",
  spindleStoppedWhileCutting: "Broche arrêtée pendant la coupe",
  spindleTargetMustBeAWholeNumberOfRpm:
    "La vitesse de broche doit être un nombre entier de tr/min.",
  spindleTargetMustBeAnIntegerFromToRpm:
    "La vitesse de broche doit être un entier entre {{p0}} et {{p1}} tr/min.",
  spotDrill: "foret à pointer",
  spotDrillV2: "Foret à pointer",
  staleJobView: "L’affichage du travail n’est plus à jour",
  standOutFromTheSurface: "{{p0}} s’écartent de la surface : {{p1}}.",
  standsOutFromTheSurface: "{{p0}} s’écarte de la surface : {{p1}}.",
  startAt: "Démarrer à {{p0}}",
  startSpindle: "Démarrer la broche",
  startSpindleV2: "démarrage de la broche",
  startTheSpindleClockwiseInstead:
    "Démarrer la broche dans le sens horaire à la place.",
  startTheSpindleWithM3AndASpeedBefore:
    "Démarrez la broche avec M3 et une vitesse avant la coupe.",
  startValuesPresetsMustBeAnArray: "start-values.presets doit être une liste.",
  starterToolNamesNoCatalog:
    "L’outil de départ {{p0}} ne cite aucun catalogue.",
  starting: "Démarrage de {{p0}}",
  startingPartOf: "Démarrage de la partie {{p0}} sur {{p1}}",
  startsAtXYMmFromItsOriginSo:
    "{{p0}} commence à X {{p1}}, Y {{p2}} mm de son origine : son origine de perçage/placement n’est donc pas sur le coin inférieur gauche de la carte.",
  startsTheSpindleWithoutASpeedSoItRuns:
    "{{p0}} démarre la broche sans vitesse : elle tourne à la dernière vitesse laissée sur la machine.",
  startsTheSpindleWithoutASpeedSoItRunsV2:
    "{{p0}} démarre la broche sans vitesse : elle tourne à {{p1}}, réglée avant.",
  statusOlderThanAFewSecondsIsNotTrusted:
    "Un état vieux de plus de quelques secondes ne sert à aucune décision. Arrêter et Réinitialiser ne l’attendent pas.",
  steel: "ACIER",
  steelBallNose: "Fraise boule pour acier {{n0}}",
  steelEndMill: "Fraise pour acier {{n0}}",
  stepAggregateExceedsItsLimit: "Un ensemble STEP dépasse sa limite.",
  stepFilesMustBeMbOrSmaller: "Un fichier STEP doit faire {{p0}} Mo au plus.",
  stepNcProject: "Projet STEP-NC",
  stepNcProjectChunksAreMissingOrOutOf:
    "Des blocs du projet STEP-NC sont absents ou dans le désordre.",
  stepNcProjectDataIsCorrupted:
    "Les données du projet STEP-NC sont corrompues.",
  stepNcProjectManifestIsCorrupted:
    "Le manifeste du projet STEP-NC est corrompu.",
  stepNcProjectManifestIsInvalid:
    "Le manifeste du projet STEP-NC n’est pas valide.",
  stepNcProjectMetadataIsMalformed:
    "Les métadonnées du projet STEP-NC sont mal formées.",
  stepNcProjectMetadataIsMissingOrDuplicated:
    "Les métadonnées du projet STEP-NC sont absentes ou en double.",
  stepNcProjectMetadataIsNotLinkedCorrectly:
    "Les métadonnées du projet STEP-NC ne sont pas liées correctement.",
  stepNcProjectV2: "projet STEP-NC",
  stepNcProjects: "Projets STEP-NC",
  stepNestingExceedsItsLimit: "L’imbrication STEP dépasse sa limite.",
  stock: "Matière",
  stockV2: "matière",
  stop: "Arrêter",
  stopConfirmed: "Arrêt confirmé",
  stopHaltsTheControllerIntoAnAlarmSoIt:
    "Arrêter met la machine en alarme : cette commande n’est donc possible que s’il y a quelque chose à arrêter : un programme, une opération en cours, un arrêt à confirmer, ou une machine qui ne se dit pas au repos (ou ne dit rien). Arrêter une machine au repos obligerait seulement à la déverrouiller.",
  stopNotConfirmed: "Arrêt non confirmé",
  stopRequested: "Arrêt demandé",
  stopSpindle: "Arrêter la broche",
  stopSpindleV2: "arrêt de la broche",
  stopTheActuatorBeforeUsingThisControl:
    "Arrêtez l’actionneur avant d’utiliser cette commande.",
  stopTheMainButtonOrACommandTheMachine:
    "Un arrêt, le bouton principal ou une commande refusée par la machine l’a arrêtée.",
  stopTheRunningJobBeforeUsingThisControl:
    "Arrêtez le travail en cours avant d’utiliser cette commande.",
  stopTheRunningProgramBeforeResettingTheMachine:
    "Arrêtez le programme en cours avant de réinitialiser la machine.",
  stopTheSpindleBeforeChangingTheTool:
    "Arrêtez la broche avant de changer d’outil.",
  stopTheSpindleBeforeSavingTheDeviceConfiguration:
    "Arrêtez la broche avant d’enregistrer la configuration de la machine.",
  stopTheSpindleBeforeStartingAProgram:
    "Arrêtez la broche avant de démarrer un programme.",
  storedAnchorsChangedUseReadAnchorsBeforeRun:
    "Les repères enregistrés ont changé. Utilisez Lire les repères avant d’exécuter.",
  straightEndMill: "Fraise droite {{n0}}",
  straightVBit: "Fraise en V droite {{n0}}",
  string: "texte",
  submit: "Valider",
  suction: "aspiration",
  suppressedPaths: "{{p0}} parcours supprimés",
  suppressedPathsFound: "Parcours supprimés retrouvés",
  surfaceTouch: "Contact de surface",
  surfacingBit: "Fraise à surfacer {{n0}}",
  svgsShowPcb2gcodeGeometryBeforeBackSideMirroringOpenspindle:
    "Les SVG montrent la géométrie de pcb2gcode avant l’effet miroir du verso. OpenSpindle affiche les vraies coordonnées CNC générées.",
  switchesAreReadFromAMachineThatReportsThem:
    "Les contacts se lisent depuis une machine qui les communique.",
  switchesReported: "Contacts communiqués",
  theParentVersionIsNotInTheProject:
    "La version d’origine « {{p0}} » n’est pas dans le projet.",
  theParentVersionNoLongerExists: "La version d’origine n’existe plus.",
  theVersionIsInvalid: "La version n’est pas valide.",
  theVersionNoLongerExists: "La version n’existe plus.",
  theWorkspaceAlreadyHoldsThisVersion: "Le projet contient déjà cette version.",
  tIsAlreadyInUse: "T{{p0}} est déjà utilisé.",
  tIsNotInUse: "T{{p0}} n’est pas utilisé.",
  tIsReservedForThe: "T{{p0}} est réservé : {{p1}}.",
  tIsReservedForThe3dProbe: "T{{p0}} est réservé à la sonde 3D.",
  tIsReservedForTheProbe: "T{{p0}} est réservé à la sonde.",
  tailstockCenter: "Centre de la contre-pointe",
  tap: "taraud",
  tapV2: "Taraud",
  taperAngle: "angle de conicité",
  taperedBallEndMill: "fraise boule conique",
  taperedBallEndMillV2: "Fraise boule conique",
  taperedBallNose: "Fraise boule conique {{n0}}",
  taperedMill: "fraise conique",
  taperedMillV2: "Fraise conique",
  text: "{{k0}} · {{k1}}",
  thatCodeIsIncorrectEnterTheSixDigitCode:
    "Ce code est incorrect. Saisissez le code à six chiffres affiché dans Fusion 360.",
  theActuatorDidNotAcknowledgeTheMove:
    "L’actionneur n’a pas accusé réception du mouvement.",
  theActuatorDidNotAnswer: "L’actionneur n’a pas répondu.",
  theActuatorDidNotConfirmTheCommand:
    "L’actionneur n’a pas confirmé la commande.",
  theActuatorRebootedItsPositionIsLost:
    "L’actionneur a redémarré ; sa position est perdue.",
  theAnchorAWorkOriginIsSetFromFor:
    "Le repère depuis lequel l’origine pièce est réglée (pour un repère de la configuration du plateau, le premier, dont il dépend) doit toujours être là où la machine connectée l’enregistre ; sinon l’origine tombe à un endroit où le repère de la machine n’est pas.",
  theAnchorPositionsAreFactoryDefaultsUseReadAnchors:
    "Les positions des repères sont celles d’usine. Utilisez Lire les repères pour les vérifier auprès de la machine avant d’exécuter.",
  theAnchorPositionsAreInvalid:
    "Les positions des repères ne sont pas valides.",
  theAnchoredProbeGridExceedsTheSupportedCoordinateRange:
    "La grille de palpage depuis un repère dépasse la plage de coordonnées prise en charge.",
  theAnchoredProbeGridExtendsBeyondTheStockAs:
    "La grille de palpage placée depuis un repère dépasse de la matière telle qu’elle est placée sur le plateau.",
  theAnchoredProbePointExceedsTheSupportedCoordinateRange:
    "Le point de palpage depuis un repère dépasse la plage de coordonnées prise en charge.",
  theAnchoredProbePointIsOffTheStockAs:
    "Le point de palpage depuis un repère est en dehors de la matière telle qu’elle est placée sur le plateau : la sonde réglerait donc le Z pièce sur une autre surface.",
  theAnchoredStartExceedsTheSupportedCoordinateRange:
    "Le départ depuis un repère dépasse la plage de coordonnées prise en charge.",
  theAnchorsBelongToAnotherDevice:
    "Les repères appartiennent à une autre machine.",
  theAnchorsLieMoreThanMmFromTheBeds:
    "Les repères sont à plus de {{p0}} mm de l’origine du plateau.",
  theAnchorsWereNotWritten: "Les repères n’ont pas été écrits.",
  theAntistaticAssist: "l’assistance antistatique",
  theArchiveIsCorrupt: "l’archive est corrompue : {{p0}}.",
  theArchiveListsMoreThanEntries: "l’archive liste plus de {{p0}} entrées.",
  theAssist: "l’assistance {{k0}}",
  theBedcleanAssist: "l’assistance nettoyage du plateau",
  theBedsPhotoCouldNotBeRead: "La photo du plateau n’a pas pu être lue.",
  theBedsPhotoCouldNotBeWritten: "La photo du plateau n’a pas pu être écrite.",
  theBedsPhotoIsNotTheSizeTheProject:
    "La photo du plateau n’a pas la taille indiquée par le projet.",
  theBlowAssist: "l’assistance soufflage d’air",
  theCameraHasNoFrameSize:
    "La caméra n’a pas de taille d’image {{p0}} × {{p1}}.",
  theColletIsNotOpen: "La pince n’est pas ouverte.",
  theColletOpenSwitchIsPressed:
    "Le contact d’ouverture de la pince est enfoncé.",
  theCombinedProgramExceedsMibOrLines:
    "Le programme combiné dépasse {{p0}} Mio ou {{p1}} lignes.",
  theConfigurationCannotBeEmpty: "La configuration ne peut pas être vide.",
  theConfigurationChangedOnTheDeviceReloadItBefore:
    "La configuration a changé sur la machine. Rechargez-la avant d’enregistrer vos modifications.",
  theConfigurationChecksumDoesNotMatchTheDevicesFile:
    "La somme de contrôle de la configuration ne correspond pas au fichier de la machine.",
  theConfigurationContainsDuplicateCameraVideoSettingsOpenFirmware:
    "La configuration contient des réglages vidéo de caméra en double. Ouvrez la configuration du firmware et retirez le doublon avant d’enregistrer la vidéo de la caméra.",
  theConfigurationContainsDuplicateLightTimerSettingsOpenFirmware:
    "La configuration contient des réglages de minuterie d’éclairage en double. Ouvrez la configuration du firmware et retirez le doublon avant de modifier la minuterie d’éclairage.",
  theConfigurationContainsDuplicateVacuumDefaultSettingsOpenFirmware:
    "La configuration contient des réglages d’aspiration en double. Ouvrez la configuration du firmware et retirez le doublon avant d’enregistrer la puissance d’aspiration.",
  theConfigurationDownloadHasAlreadyStarted:
    "Le téléchargement de la configuration a déjà commencé.",
  theConfigurationDownloadIsNotComplete:
    "Le téléchargement de la configuration n’est pas terminé.",
  theConfigurationDownloadWasCancelled:
    "Le téléchargement de la configuration a été annulé.",
  theConfigurationFileIsNotValidUtf8Text:
    "Le fichier de configuration n’est pas du texte UTF-8 valide.",
  theConfigurationIsTooLarge: "La configuration est trop volumineuse.",
  theConfigurationMustBeAtMost256Kib:
    "La configuration doit faire 256 Kio au plus.",
  theConfigurationNeedsAtLeastOneSetting:
    "La configuration a besoin d’au moins un réglage.",
  theConfigurationTextIsInvalid:
    "Le texte de la configuration n’est pas valide.",
  theConfigurationTransferFailedConnectAgainToReadThe:
    "Échec du transfert de configuration. Reconnectez-vous pour lire le fichier enregistré.",
  theConfigurationTransferTimedOut:
    "Le transfert de configuration a dépassé le délai.",
  theConnectedDeviceMustStillStoreTheAnchorsOf:
    "La machine connectée doit toujours enregistrer les repères lus pour la plaque, dont celui de l’opération de palpage, ou pour un repère de la configuration du plateau, le premier, dont il dépend.",
  theControllerDidNotBecomeReadyForNoCommand:
    "La machine n’est pas devenue prête pour : {{p0}}. Aucune commande n’a été envoyée.",
  theControllerRunsOneOperationAtATimeNothing:
    "La machine exécute une opération à la fois ; rien n’est mis en attente. Arrêter y met fin.",
  theCoverWasOpenedWhileMachining: "Le capot a été ouvert pendant l’usinage.",
  theCutOutMustStayInsideTheStock:
    "La découpe doit rester à l’intérieur de la matière.",
  theCutOutsMustLeaveSomeMaterial:
    "Les découpes doivent laisser de la matière.",
  theCutSimulationCouldNotStart: "La simulation de coupe n’a pas pu démarrer.",
  theCutSimulationWasIdle: "La simulation de coupe est restée inactive.",
  theCutSimulationWasStopped: "La simulation de coupe a été arrêtée.",
  theCutsReachBeyondTheStockAsPlacedThe:
    "Les coupes dépassent de la matière telle qu’elle est placée ; le tracé suit leur trajet.",
  theCuttingMovesAreOffTheStockAsPlaced:
    "Les mouvements de coupe sont en dehors de la matière telle qu’elle est placée.",
  theDeferredReadWasCancelled: "La lecture différée a été annulée.",
  theDepthOfCutCouldNotBeCalculated:
    "La profondeur de coupe n’a pas pu être calculée.",
  theDeviceCancelledTheConfigurationDownload:
    "La machine a annulé le téléchargement de la configuration.",
  theDeviceCancelledTheFileTransfer:
    "La machine a annulé le transfert du fichier.",
  theDeviceClosedTheConnection: "La machine a fermé la connexion.",
  theDeviceConnectionChangedAdjustTheWorkLightBrightness:
    "La connexion à la machine a changé. Réglez de nouveau la luminosité de l’éclairage de travail.",
  theDeviceConnectionChangedNoAutomaticWorkLightOff:
    "La connexion à la machine a changé. Aucune commande d’extinction automatique n’a été envoyée.",
  theDeviceConnectionChangedReadItsConfigurationBeforeSaving:
    "La connexion à la machine a changé. Lisez sa configuration avant d’enregistrer.",
  theDeviceConnectionClosed: "La connexion à la machine s’est fermée.",
  theDeviceConnectionFailed: "La connexion à la machine a échoué ({{p0}}).",
  theDeviceDidNotAcknowledge: "La machine n’a pas accusé réception : {{p0}}.",
  theDeviceDidNotAcknowledgeTheProgramWasNot:
    "La machine n’a pas accusé réception : {{p0}}. Le programme n’a pas été démarré.",
  theDeviceDidNotApplyTheRequestedAssistMode:
    "La machine n’a pas appliqué l’assistance demandée. Certains réglages peuvent rester modifiés ; le programme n’a pas été démarré.",
  theDeviceDidNotApplyTheRequestedAssistModeV2:
    "La machine n’a pas appliqué l’assistance demandée ; la partie {{p0}} sur {{p1}} n’a pas été démarrée.",
  theDeviceDidNotForgetItsToolSoThe:
    "La machine n’a pas oublié son outil : le premier changement d’outil pourrait donc ne pas s’arrêter ; le programme n’a pas été démarré.",
  theDeviceDidNotReturnAHeightMapRectangular:
    "La machine n’a pas renvoyé de carte de hauteurs. Le palpage en grille rectangulaire est peut-être indisponible.",
  theDeviceDidNotStartTheProgram:
    "La machine n’a pas démarré le programme : {{p0}}",
  theDeviceDidNotStoreTheBedSetupsAnchors:
    "La machine n’a pas enregistré les repères des configurations du plateau.",
  theDeviceDidNotTakeTheAnchorSetting:
    "La machine n’a pas pris le réglage de repère.",
  theDeviceDoesNotReportItsBedCleanMode:
    "La machine n’indique pas son mode de nettoyage du plateau ; la fin du travail ne peut pas être vérifiée.",
  theDeviceDoesNotReportTheAssistMode:
    "La machine n’indique pas le mode d’assistance {{p0}}.",
  theDeviceHasNoRoomToStore:
    "La machine n’a pas la place d’enregistrer {{p0}}.",
  theDeviceHasNoSavedConfigurationToStoreAnchors:
    "La machine n’a pas de configuration enregistrée où garder des repères.",
  theDeviceHasNotConfirmedTheProgramStartedWatch:
    "La machine n’a pas confirmé le démarrage du programme. Surveillez la machine ; Arrêter reste disponible. L’exécution n’a pas été relancée.",
  theDeviceIsDisconnected: "La machine est déconnectée.",
  theDeviceMustBeIdleOrHaltedWithNo:
    "La machine doit être au repos ou en alarme, sans programme en cours.",
  theDeviceMustBeIdleOrPausedAtA:
    "La machine doit être au repos, ou arrêtée sur une pause du programme.",
  theDeviceMustBeIdleWithNoActiveProgram:
    "La machine doit être au repos, sans programme en cours.",
  theDeviceMustReportACuttingToolBeforeStarting:
    "La machine doit signaler un outil de coupe avant de démarrer la broche.",
  theDeviceMustReportAReleasedEmergencyStopBefore:
    "La machine doit signaler l’arrêt d’urgence relâché avant d’exécuter.",
  theDeviceMustReportTheSpindleStoppedFirst:
    "La machine doit d’abord signaler la broche arrêtée.",
  theDeviceReadsBackOtherAddedAnchorsThanThose:
    "La machine relit d’autres repères ajoutés que ceux écrits.",
  theDeviceReadsBackOtherAnchorPositionsThanThose:
    "La machine relit d’autres positions de repère que celles écrites.",
  theDeviceRefusedTheConfigurationTransfer:
    "La machine a refusé le transfert de configuration.",
  theDeviceRejected: "La machine a refusé : {{p0}} — {{p1}}",
  theDeviceRejectedTheClockRead:
    "La machine a refusé la lecture de l’horloge : {{p0}}",
  theDeviceRejectedTheFileTransferTheProgramWas:
    "La machine a refusé le transfert du fichier : {{p0}}. Le programme n’a pas été démarré.",
  theDeviceRejectedTheHeightMapRead:
    "La machine a refusé la lecture de la carte de hauteurs : {{p0}}",
  theDeviceRejectedTheHomedAxesCheck:
    "La machine a refusé la vérification de la prise d’origine des axes : {{p0}}",
  theDeviceRejectedTheSwitchRead:
    "La machine a refusé la lecture des contacts : {{p0}}",
  theDeviceReportedInconsistentMachineModels:
    "La machine a annoncé des modèles de machine incohérents.",
  theDeviceReportedNoMeasuredHeights:
    "La machine n’a communiqué aucune hauteur mesurée.",
  theDeviceReportsAGridButThisOperationProbes:
    "La machine communique une grille de {{p0}} × {{p1}}, mais cette opération palpe {{p2}} × {{p3}}. La carte vient peut-être d’un autre palpage.",
  theDeviceReportsMeasuredHeightsWithoutAnyThereIs:
    "La machine communique les hauteurs mesurées ; sans elles, il n’y a pas de surface à suivre.",
  theDeviceRequestedAConfigurationDownloadRetry:
    "La machine a demandé de recommencer le téléchargement de la configuration.",
  theDeviceRequestedAFileRetryRunStoppedWithout:
    "La machine a demandé de renvoyer le fichier. L’exécution s’est arrêtée sans réessayer.",
  theDeviceStoredAs: "La machine a enregistré {{p0}} sous la forme {{p1}}.",
  theDeviceStoresAtMostAnchorsBesidesItsOwn:
    "La machine enregistre au plus {{p0}} repères en plus des siens.",
  theDeviceWasDisconnected: "La machine a été déconnectée.",
  theDevicesAnchorsComeFirstAtMostThenAt:
    "Les repères de la machine viennent en premier, {{p0}} au plus, puis {{p1}} au plus de sa configuration du plateau.",
  theDevicesGridIsTheOneTheOperationProbes:
    "La grille de la machine est celle que l’opération palpe ; une autre peut venir d’un autre palpage.",
  theDoesNotProbe: "{{p0}} : la {{p1}} ne palpe pas.",
  theDoesNotSupport: "{{p0}} : la {{p1}} ne prend pas en charge {{p2}}.",
  theDoesNotSupportForThisOperation:
    "{{p0}} : la {{p1}} ne prend pas en charge {{p2}} pour cette opération.",
  theEStopIsPressedSoTheMotorsAre:
    "L’arrêt d’urgence est enfoncé, les moteurs sont donc coupés : la machine ne peut ni bouger ni faire sa prise d’origine.",
  theEStopWasPressed: "L’arrêt d’urgence a été enfoncé.",
  theElectronicsCabinetPassedItsTemperatureLimit:
    "L’armoire électronique a dépassé sa limite de température.",
  theEmbeddedDataFailedItsIntegrityCheck:
    "Les données intégrées ont échoué au contrôle d’intégrité.",
  theEmbeddedDataHasTheWrongLength:
    "Les données intégrées n’ont pas la bonne longueur.",
  theExceedsTheMbLimit: "Le fichier ({{p0}}) dépasse la limite de {{p1}} Mo.",
  theFastestACuttingMoveMayGoDownA:
    "La vitesse maximale à laquelle un mouvement de coupe peut descendre : une plongée droite à son avance, une rampe à une partie de celle-ci.",
  theFastestFeedAMoveMayCutAt:
    "L’avance la plus rapide à laquelle un mouvement peut couper.",
  theFirmwares3dProbingM4801ToM48010:
    "Le palpage 3D du firmware (M480.1 à M480.10) exige une opération de palpage 3D, T{{p0}} actif, la broche arrêtée et G21 G90.",
  theFirmwaresProbingM495RequiresAHeightMapOr:
    "Le palpage du firmware (M495) exige une opération de carte de hauteurs ou de mesure par contact, T0 actif, la broche arrêtée et G21 G90.",
  theFixtureCatalogExceedsTheStorageLimit:
    "le catalogue de montages dépasse la limite de stockage",
  theFixtureIsNoLongerOnThePlate: "Ce montage n’est plus sur la plaque.",
  theFixtureIsNotInTheGlobalCatalog:
    "Ce montage n’est pas dans le catalogue général.",
  theFixtureLibrary: "La bibliothèque de montages",
  theFixtureLibraryHoldsAtMostProfiles:
    "La bibliothèque de montages contient au plus {{p0}} profils.",
  theFusionConnectionHasExpiredClickConnectToOpenspindle:
    "La connexion à Fusion a expiré. Cliquez de nouveau sur Connect to OpenSpindle dans Fusion 360.",
  theFusionConnectionWasCancelled: "La connexion à Fusion a été annulée.",
  theFusionNcProgramMustContainValidUtf8:
    "Le programme NC de Fusion doit contenir du texte UTF-8 valide.",
  theFusionPostMustProducePlainNcWithoutAn:
    "Le post-processeur Fusion doit produire un programme NC simple, sans l’enveloppe de plaque d’OpenSpindle.",
  theFusionRequestWasCancelled: "La demande à Fusion a été annulée.",
  theFusionResponseIsTooLarge: "La réponse de Fusion est trop volumineuse.",
  theHeightsDeviateFromAPlaneByNoMore:
    "Les hauteurs ne s’écartent pas d’un plan de plus que la tolérance de planéité.",
  theIsEmpty: "Le fichier ({{p0}}) est vide.",
  theIsNotInTheProject: "Élément absent du projet : {{p0}}.",
  theIsSavedAsBytesNotText:
    "Le fichier ({{p0}}) s’enregistre en binaire, pas en texte.",
  theIsSavedAsTextNotBytes:
    "Le fichier ({{p0}}) s’enregistre en texte, pas en binaire.",
  theLibraryHasRoomForItHoldsAtMost:
    "Place restante dans la bibliothèque : {{p0}} (10 000 outils au plus), et {{p1}} en ajoute {{p2}}.",
  theLibraryIsFull: "La bibliothèque est pleine.",
  theLibraryIsTooLargeToExport:
    "La bibliothèque est trop volumineuse pour être exportée : {{p0}}.",
  theLibraryToolAnEntryNamesMustStillBe:
    "L’outil de bibliothèque cité par une entrée doit toujours être dans la bibliothèque : l’y supprimer laisse l’entrée telle quelle.",
  theLine: "la ligne",
  theLogWasNotExported: "Le journal n’a pas été exporté",
  theMachineAbortedTheProgram: "La machine a interrompu le programme : {{p0}}",
  theMachineAppliesNoHeightMap:
    "La machine n’applique aucune carte de hauteurs.",
  theMachineAppliesTheHeightMapItProbedLast:
    "La machine applique la dernière carte de hauteurs palpée jusqu’à ce qu’on l’efface, qu’une autre la remplace ou qu’elle redémarre. Une plaque qui n’en palpe pas coupe en suivant cette carte, avec un Z pièce réglé par rapport à elle.",
  theMachineBeganPlayingAFileOfBytesInstead:
    "La machine a commencé à exécuter un fichier de {{p0}} octets au lieu des {{p1}} octets de {{p2}} : elle retrouve le fichier par une somme de contrôle de son nom, un autre fichier de sa carte est donc peut-être en cours. OpenSpindle a envoyé l’arrêt ; vérifiez la machine avant de relancer.",
  theMachineCannotReadItsSdCard: "La machine ne peut pas lire sa carte SD.",
  theMachineDidNotComeBackAfterTheReset:
    "La machine n’est pas revenue après la réinitialisation. Reconnectez-la une fois allumée.",
  theMachineDidNotConfirm: "La machine n’a pas confirmé : {{p0}}.",
  theMachineDidNotConfirmStop: "La machine n’a pas confirmé l’arrêt.",
  theMachineDidNotConfirmStopCheckTheMachine:
    "La machine n’a pas confirmé l’arrêt. Vérifiez la machine ; Arrêter reste disponible.",
  theMachineEntered: "La machine est passée à l’état {{p0}}",
  theMachineEnteredAlarmDuring:
    "La machine est passée en alarme pendant : {{p0}}.",
  theMachineEnteredBeforePartOfStarted:
    "La machine est passée à l’état {{p0}} avant le démarrage de la partie {{p1}} sur {{p2}}.",
  theMachineEnteredHaltReason:
    "La machine est passée à l’état {{p0}} (raison d’arrêt {{p1}})",
  theMachineHaltedWithAnAlarmOpenspindleDoesNot:
    "La machine s’est arrêtée sur une alarme qu’OpenSpindle ne connaît pas.",
  theMachineIsIdleThereIsNothingToStop:
    "La machine est au repos : il n’y a rien à arrêter.",
  theMachineIsRestarting: "La machine redémarre.",
  theMachineIsRunningAProgramStopItBefore:
    "La machine exécute un programme. Arrêtez-la avant d’utiliser cette commande.",
  theMachineLeftOutLineOfTheProgramAs:
    "La machine a sauté la ligne {{p0}} du programme en le lisant : elle n’exécute donc plus le programme envoyé. OpenSpindle a envoyé l’arrêt ; vérifiez la machine avant de relancer.",
  theMachineMovesAfterParkingOnLineAProgram:
    "La machine bouge encore après son retour en position de repos ({{p0}}) à la ligne {{p1}} ; un programme ne peut le faire qu’après son dernier mouvement.",
  theMachineMustSupportReadingAndWritingItsSaved:
    "La machine doit permettre de lire et d’écrire sa configuration enregistrée.",
  theMachineNeverReportedTheProgramRunningCheckThe:
    "La machine n’a jamais signalé le programme en cours. Vérifiez-la avant de relancer.",
  theMachineProbesTheGridItselfReportsTheHeight:
    "La machine palpe elle-même la grille, communique la carte de hauteurs et corrige les coupes suivantes en conséquence.",
  theMachineProcessIsNotRunning:
    "Le processus qui parle à la machine n’est pas lancé.",
  theMachineReportedAnErrorDuringTheProgram:
    "La machine a signalé une erreur pendant le programme : {{p0}}",
  theMachineReportedErrorsDuringTheProgram:
    "La machine a signalé {{p0}} erreurs pendant le programme : {{p1}}",
  theMachineStillAppliesAHeightMapFromEarlier:
    "La machine applique encore la carte de hauteurs d’un palpage précédent ({{p0}} mm du plus bas au plus haut), et cette plaque n’en palpe pas : ses coupes suivent donc cette carte. Ne la gardez que pour la même matière au même endroit ; sinon, effacez-la et réglez de nouveau le Z pièce.",
  theMachinesOriginIsMmFromWhereThePlate:
    "L’origine de la machine est à {{p0}} mm de l’endroit où la plaque l’a lue la dernière fois : la vue 3D et ses vérifications placent donc la plaque ailleurs.",
  theMachinesOwnProbingCycleFindsTheCornerOr:
    "Le cycle de palpage de la machine trouve le coin ou le centre avec la sonde 3D, y place l’origine pièce et signale chaque contact.",
  theMachinesOwnZProbeTouchesAtAStored:
    "Le palpage Z propre à la machine touche à un repère enregistré, y règle le Z pièce et signale le contact.",
  theMachinesZProbeRunsWithTheProbeIn:
    "Le palpage Z de la machine s’exécute avec la sonde en T0, pas avec une sonde 3D.",
  theMachinesZProbeTouchesOnlyAtAStored:
    "La sonde Z de la machine ne palpe qu’à un repère enregistré, sur une plaque dont le programme règle X et Y pièce depuis ses repères : palpez à un repère, et lisez les repères de la plaque depuis sa machine.",
  theMachinesZProbeTouchesOnlyAtAStoredV2:
    "Le palpage Z de la machine ne touche qu’à un repère enregistré : choisissez des repères enregistrés pour la machine de cette plaque.",
  theMachinesZProbeTouchesOnlyAtAStoredV3:
    "Le palpage Z de la machine ne touche qu’à un repère enregistré : palpez à un repère.",
  theMachinesZProbeTouchesOnlyOnAPlate:
    "Le palpage Z de la machine ne touche que sur une plaque dont le programme règle X et Y pièce depuis ses repères : lisez-les depuis la machine de la plaque, ou gardez l’origine pièce relative à l’un d’eux.",
  theMmProbeGridIsLargerThanTheMm:
    "La grille de palpage de {{p0}} × {{p1}} mm est plus grande que la matière de {{p2}} × {{p3}} mm.",
  theModelContainsNoSurfacesToShow:
    "Le modèle ne contient aucune surface à montrer.",
  theModelFileIsIncomplete: "Le fichier du modèle est incomplet.",
  theModelHasInvalidGlbChunks: "Le modèle a des blocs GLB non valides.",
  theModelHasInvalidGltfMetadata:
    "Le modèle a des métadonnées glTF non valides.",
  theModelHasMoreThanTrianglesSimplifyItAnd:
    "Le modèle a plus de {{p0}} triangles. Simplifiez-le et réessayez.",
  theModelIsNotInTheModelsLibrary:
    "Le modèle n’est pas dans la bibliothèque de modèles.",
  theModelIsTooDetailedToDisplayItsMesh:
    "Le modèle est trop détaillé pour être affiché : son maillage ferait {{p0}}, et un maillage peut faire au plus {{p1}} Mo. Simplifiez-le et réessayez.",
  theModelMetadataIsTooComplex:
    "Les métadonnées du modèle sont trop complexes.",
  theModelMustContainFiniteGeometryWithin10Metres:
    "Le modèle doit contenir une géométrie finie à moins de 10 mètres de son origine.",
  theModelWasNotAddedToYourModelsLibrary:
    "Le modèle « {{p0}} » n’a pas été ajouté à votre bibliothèque de modèles ({{p1}}) ; ses montages s’affichent comme des boîtes.",
  theModelsBoundsHoldNothing: "Les limites du modèle ne contiennent rien.",
  theModelsDoesNotMatchItsRecord:
    "L’élément « {{p0}} » du modèle ne correspond pas à son enregistrement.",
  theModelsLibraryHoldsAtMostModelsRemoveSome:
    "La bibliothèque de modèles contient au plus {{p0}} modèles. Retirez-en d’abord.",
  theMoveIsNotADistance: "Le déplacement n’est pas une distance.",
  theMustContainTextWithoutNulCharacters:
    "Le fichier ({{p0}}) doit contenir du texte sans caractère NUL.",
  theNcExceedsTheMibLimit: "Le NC dépasse la limite de {{p0}} Mio.",
  theNcProgramIsEmpty: "Le programme NC est vide.",
  theObstacleSearchCouldNotStart:
    "La recherche d’obstacles n’a pas pu démarrer.",
  theOperationBeforeLeavesTheProbeOverTheCorner:
    "L’opération précédente laisse la sonde au-dessus du coin ou de l’ouverture trouvés : elle descendrait donc sur une arête ou à côté de la matière. Placez le point de contact depuis un repère enregistré, à l’intérieur de la matière.",
  theOperationChangedSinceItWasRead: "L’opération a changé depuis sa lecture.",
  theOperationNoLongerExists: "L’opération n’existe plus.",
  thePathIsCutAsProgrammed: "Le parcours est coupé comme programmé.",
  thePcbSourceExceedsThe8MibLimit: "La source PCB dépasse la limite de 8 Mio.",
  thePhotoCouldNotBeDrawn: "La photo n’a pas pu être dessinée.",
  thePlateAlreadyHoldsThisFixture: "La plaque contient déjà ce montage.",
  thePlateAlreadyHoldsThisOperation: "La plaque contient déjà cette opération.",
  thePlateHasNoMachiningOperations: "La plaque n’a aucune opération d’usinage.",
  thePlateHasNoMachiningOperationsAndNoStock:
    "La plaque n’a ni opération d’usinage ni matière.",
  thePlateHasNoProgramToExport: "La plaque n’a pas de programme à exporter.",
  thePlateHasNoStockToLock: "La plaque n’a pas de matière à verrouiller.",
  thePlateHasNoStockToPlace: "La plaque n’a pas de matière à placer.",
  thePlateHoldsNoMoreFixturesSoItDoes:
    "La plaque ne peut plus contenir de montage : elle n’a donc pas {{p0}}.",
  thePlateNoLongerExists: "La plaque n’existe plus.",
  thePlatesAnchorsHaveNoFirstAnchor:
    "Les repères de la plaque n’ont pas de premier repère.",
  thePlatesMachiningOperationsHaveNoCuttingMoves:
    "Les opérations d’usinage de la plaque n’ont aucun mouvement de coupe.",
  theProbeComesDownToZBelowTheTop:
    "La sonde descend à Z {{p0}}, sous le dessus de ce qui se trouve dessous : relevez Z au-dessus, ou laissez Z vide pour chercher vers le bas depuis le dégagement.",
  theProbeComesDownToZInsideWhoseTop:
    "La sonde descend à Z {{p0}} à l’intérieur de {{p1}}, dont le dessus est à Z {{p2}} : relevez Z au-dessus, ou laissez Z vide pour chercher vers le bas depuis le dégagement.",
  theProbeComesDownToZOverWhoseHeight:
    "La sonde descend à Z {{p0}} au-dessus de {{p1}}, dont la hauteur est inconnue : partez d’ailleurs, ou retirez cet élément du plateau et de la plaque.",
  theProbeComesDownToZThroughWhoseTop:
    "La sonde descend à Z {{p0}} à travers {{p1}}, dont le dessus est à Z {{p2}} : relevez Z au-dessus, ou laissez Z vide pour chercher vers le bas depuis le dégagement.",
  theProbeGridIsInvalid: "la grille de palpage n’est pas valide.",
  theProbeGridIsLargerThanTheStock:
    "La grille de palpage est plus grande que la matière.",
  theProbeIsNotSetUpOrItsBattery:
    "La sonde n’est pas configurée, ou sa batterie est vide.",
  theProbingIsInvalid: "le palpage n’est pas valide.",
  theProfile: "le profil",
  theProgram: "Le programme",
  theProgramAskedForAToolTheToolChanger:
    "Le programme a demandé un outil que le changeur d’outils ne contient pas.",
  theProgramContainsNoExecutableNcBlocks:
    "Le programme ne contient aucun bloc NC exécutable.",
  theProgramCouldNotBeStarted: "Le programme n’a pas pu être démarré.",
  theProgramThreadWasIdle: "La préparation du programme est restée inactive.",
  theProgramV2: "le programme",
  theProgramWasAborted: "Le programme a été interrompu.",
  theProgramWasEditedAfterExportItsSetupWas:
    "Le programme a été modifié après l’export : sa préparation est conservée, mais il est importé comme un seul programme au lieu de ses opérations modifiables.",
  theProgramWasNotStarted: "Le programme n’a pas été démarré.",
  theProgramsTool: "l’outil du programme",
  theProgramsToolV2: "L’outil du programme",
  theProjectCouldNotBeRead: "Le projet n’a pas pu être lu.",
  theProjectDataExceedsTheMibLimit:
    "Les données du projet dépassent la limite de {{p0}} Mio.",
  theProjectDataHasNoValidFormatVersion:
    "Les données du projet n’ont pas de version de format valide.",
  theProjectDataIsInvalid: "Les données du projet ne sont pas valides : {{p0}}",
  theProjectExceedsTheLimitOfStepEntityRecords:
    "Le projet dépasse la limite de {{p0}} enregistrements d’entités STEP.",
  theProjectExceedsTheMbFileLimit:
    "Le projet dépasse la limite de {{p0}} Mo par fichier.",
  theRackSlotDoesNotExist: "Cet emplacement du râtelier n’existe pas.",
  theRequestWasCancelled: "La demande a été annulée.",
  theSavedConfigurationIsUnverifiedReadItAgainBefore:
    "La configuration enregistrée n’est pas vérifiée ; relisez-la avant toute autre modification.",
  theSelectedProbeAnchorIsUnavailable:
    "Le repère de palpage choisi est indisponible.",
  theSettingForAddedAnchorPlace:
    "le réglage de l’emplacement de repère ajouté {{p0}}",
  theSpindlePassedItsTemperatureLimit:
    "La broche a dépassé sa limite de température.",
  theSpindleStalled: "La broche s’est bloquée.",
  theSpindleStaysOff: "La broche reste arrêtée.",
  theSpindlesDriverReportedAFault:
    "Le pilote de la broche a signalé un défaut.",
  theStartCheckEnded: "La vérification du démarrage est terminée.",
  theStepConversionWasStopped: "La conversion STEP a été arrêtée.",
  theStepConverterCouldNotBeLoaded:
    "Le convertisseur STEP n’a pas pu être chargé.",
  theStepConverterCouldNotStart: "Le convertisseur STEP n’a pas pu démarrer.",
  theStepConverterWasIdle: "Le convertisseur STEP est resté inactif.",
  theStepFileCouldNotBeConverted: "Le fichier STEP n’a pas pu être converti.",
  theStepFileIsTooLarge: "Le fichier STEP est trop volumineux.",
  theStepNcStructureOrNcSourceDiffersFrom:
    "La structure STEP-NC ou la source NC diffère des métadonnées enregistrées du projet OpenSpindle.",
  theStock: "la matière",
  theStockListIsMissing: "la liste de matières manque",
  theStockSizeIsUnspecifiedSoTheProbeGrid:
    "La taille de la matière n’est pas précisée : la grille de palpage ne peut donc pas lui être comparée.",
  theStockSizeIsUnspecifiedSoTheTouchPoint:
    "La taille de la matière n’est pas précisée : le point de contact ne peut donc pas lui être comparé.",
  theStockTop: "le dessus de la matière",
  theSurfaceIsTiltedByMmAcrossTheGrid:
    "La surface est inclinée de {{p0}} mm sur la grille ; la compensation la suit.",
  theSurfaceTiltsAcrossTheGridByNoMore:
    "La surface ne s’incline pas sur la grille de plus que la tolérance de planéité ; la compensation suit une inclinaison plus forte.",
  theToolAndStockLibraries: "Les bibliothèques d’outils et de matières",
  theToolArchiveContainsNoJsonLibraries:
    "L’archive d’outils ne contient aucune bibliothèque JSON.",
  theToolCatalogListIsUnreadable:
    "La liste des catalogues d’outils est illisible.",
  theToolChangerDidNotReachItsHomeSwitch:
    "Le changeur d’outils n’a pas atteint son contact d’origine.",
  theToolCouldNotBeChangedOrMeasured:
    "L’outil n’a pas pu être changé ou mesuré.",
  theToolIsNotInTheLibrary: "Cet outil n’est pas dans la bibliothèque.",
  theToolListIsMissing: "la liste d’outils manque",
  theToolTableListsMoreThanOnce:
    "La table d’outils cite {{p0}} plusieurs fois.",
  theTouchOffIsInvalid: "la mesure par contact n’est pas valide.",
  theTraceIsInvalid: "le tracé n’est pas valide.",
  theWindowDisconnected: "La fenêtre s’est déconnectée.",
  theWorkLightIsAlreadyOff: "L’éclairage de travail est déjà éteint.",
  theWorkLightIsOff: "L’éclairage de travail est éteint.",
  theWorkOriginIsSetFromUseReadAnchors:
    "L’origine pièce est réglée depuis {{p0}} : utilisez Lire les repères pour charger les repères de la machine connectée avant d’exécuter.",
  theWorkspaceAlreadyHoldsThisPlate:
    "L’espace de travail contient déjà cette plaque.",
  theXMotorsDriverReportedAFault: "Le pilote du moteur X a signalé un défaut.",
  theYMotorsDriverReportedAFault: "Le pilote du moteur Y a signalé un défaut.",
  theZ1DoesNotKnowG43ItMeasuresEach:
    "La Z1 ne connaît pas G43 : elle mesure chaque outil au changement d’outil.",
  theZ1HasNoCutterCompensationItCutsThe:
    "La Z1 n’a pas de compensation de fraise : elle coupe le parcours programmé, pas un parcours décalé du rayon de l’outil.",
  theZ1HasNoCutterRadiusCompensationItCuts:
    "La Z1 n’a pas de compensation de rayon de fraise : elle coupe le parcours programmé, pas un parcours décalé du rayon de l’outil.",
  theZ1IgnoresM4SoTheSpindleStaysOff:
    "La Z1 ignore M4 : la broche reste donc arrêtée.",
  theZ1MeasuresEachToolAtItsToolChange:
    "La Z1 mesure chaque outil au changement d’outil et applique elle-même sa longueur. Elle ne connaît pas G43.",
  theZ1ReadsG901AsG90AndAlways:
    "La Z1 lit G90.1 comme G90 et prend toujours I, J et K comme des décalages depuis le début de l’arc : les arcs qui suivent tournent donc autour du mauvais centre.",
  theZ1ReadsG911AsG91SoThe:
    "La Z1 lit G91.1 comme G91 : les mouvements qui suivent sont donc pris comme des distances. Ses centres d’arc sont toujours des décalages depuis le début de l’arc, ce que G91.1 demande.",
  theZ1ReadsG911AsG91SoTheV2:
    "La Z1 lit G91.1 comme G91 : les mouvements qui suivent sont donc pris comme des distances.",
  theZ1TakesAnArcsCentreOnlyFromI:
    "La Z1 ne prend le centre d’un arc que de I, J et K : un arc donné par R n’a donc pas de centre.",
  theZ1TakesAnArcsCentreOnlyFromIV2:
    "La Z1 ne prend le centre d’un arc que de I, J et K : les arcs donnés par R n’en ont donc pas.",
  theZ1TakesIJAndKAsOffsets:
    "La Z1 prend I, J et K comme des décalages : les arcs après G90.1 tournent donc autour du mauvais centre.",
  theZ1sOwnCommandsThatDeleteOrRenameFiles:
    "Les commandes propres à la Z1 qui suppriment ou renomment des fichiers de sa mémoire, modifient ses réglages ou ses réglages d’usine, lancent la mise à jour du firmware ou lancent un fichier sans passer par Exécuter.",
  theZ1sSpindleTurnsClockwiseOnlyItIgnoresM4:
    "La broche de la Z1 ne tourne que dans le sens horaire. Elle ignore M4 : la broche reste donc arrêtée pendant que le programme coupe.",
  theZMotorsDriverReportedAFault: "Le pilote du moteur Z a signalé un défaut.",
  thereIsNoFirmwareAdapter:
    "Il n’existe pas d’adaptateur de firmware « {{p0}} ».",
  thereIsNoProgramAt: "Il n’y a pas de programme à l’emplacement {{p0}}.",
  thisConnectionRequestHasExpiredClickConnectToOpenspindle:
    "Cette demande de connexion a expiré. Cliquez de nouveau sur Connect to OpenSpindle dans Fusion 360.",
  thisControlIsNotReportedByTheDevice:
    "Cette commande n’est pas communiquée par la machine.",
  thisControlRequiresAnIdleMachine:
    "Cette commande exige une machine au repos.",
  thisCopyOfOpenspindleDoesNotSendErrorReports:
    "Cette copie d’OpenSpindle n’envoie pas de rapports d’erreur.",
  thisDeviceProfileIsNoLongerAvailable:
    "Ce profil de machine n’est plus disponible.",
  thisFileGeneratesMultipleToolSlotsPcbOperationsSupport:
    "Ce fichier génère plusieurs emplacements d’outil ({{p0}}). Les opérations PCB prennent en charge un seul outil.{{p1}}",
  thisFileIsntAReadableStepModel:
    "Ce fichier n’est pas un modèle STEP lisible.",
  thisFusionProgramIsNoLongerAvailableRefreshThe:
    "Ce programme Fusion n’est plus disponible. Actualisez la liste des programmes.",
  thisIsNotAnOpenspindleStepNcProjectGeneral:
    "Ce fichier n’est pas un projet STEP-NC d’OpenSpindle. L’import de STEP de CAO générale ou de STEP-NC d’autres logiciels n’est pas pris en charge.",
  thisMachineCannotSwitchOnAProbesPointerTo:
    "Cette machine ne peut pas allumer le pointeur d’une sonde pour tracer.",
  thisMachineDoesNotExposeAConfigurationFile:
    "Cette machine ne donne pas accès à un fichier de configuration.",
  thisMachineDoesNotReportItsSwitches:
    "Cette machine ne communique pas l’état de ses contacts.",
  thisMachineDoesNotStoreAnchors: "Cette machine n’enregistre pas de repères.",
  thisMachineDoesNotSupport: "Cette machine ne prend pas en charge {{p0}}.",
  thisMachineDoesNotSupportAConfigurationEditor:
    "Cette machine ne permet pas de modifier sa configuration.",
  thisMachineHasNoClockToSet: "Cette machine n’a pas d’horloge à régler.",
  thisMachineStoresNoAnchorsBesidesItsOwn:
    "Cette machine n’enregistre aucun repère en plus des siens.",
  thisMachinesAnchorsCannotBeChanged:
    "Les repères de cette machine ne peuvent pas être modifiés.",
  thisModelIsNoLongerInTheLibrary: "Ce modèle n’est plus dans la bibliothèque.",
  thisModelIsTooDetailedToDisplayItHas:
    "Ce modèle est trop détaillé pour être affiché : il a {{p0}} triangles, et un modèle peut en avoir au plus {{p1}}.",
  thisPlateHasNoRackKit: "Cette plaque n’a pas de kit de râtelier.",
  thisProjectWasSavedByANewerVersionOf:
    "Ce projet a été enregistré par une version plus récente d’OpenSpindle (format de projet {{p0}}). Mettez OpenSpindle à jour pour l’ouvrir.",
  thisProjectWasSavedByAnEarlierVersionOf:
    "Ce projet a été enregistré par une version plus ancienne d’OpenSpindle (format de projet {{p0}}), que cette version ne peut pas ouvrir.",
  thisRunRequestWasAlreadyUsedReviewTheMachine:
    "Cette demande d’exécution a déjà servi. Vérifiez la machine et lancez une nouvelle exécution ; elle n’est jamais rejouée.",
  thisStepFileContainsNoSolidGeometry:
    "Ce fichier STEP ne contient aucune géométrie solide.",
  thisStepFileCouldNotBeConvertedItMay:
    "Ce fichier STEP n’a pas pu être converti. Il est peut-être abîmé, ou trop complexe à traiter.",
  threadMill: "fraise à fileter",
  threadMillV2: "Fraise à fileter",
  threadMillV3: "Fraise à fileter {{n0}}",
  threadPitchMin: "pas de filetage minimum",
  threadProfileAngle: "angle du profil de filetage",
  throughTool: "par l’outil",
  tiCoated: "revêtement titane",
  timedOutCheckingTheDeviceStateAndHomedAxes:
    "Délai dépassé en vérifiant l’état de la machine et la prise d’origine des axes. Aucune commande de lancement n’a été envoyée.",
  timedOutReadingFirmware: "Délai dépassé pendant la lecture du firmware",
  timedOutReadingFirmwareSetting:
    "Délai dépassé en lisant le réglage de firmware {{p0}}.",
  timedOutReadingTheDevicesAddedAnchors:
    "Délai dépassé en lisant les repères ajoutés de la machine.",
  timedOutStoring: "Délai dépassé en enregistrant : {{p0}}.",
  timedOutVerifyingTheDevice: "Délai dépassé en vérifiant la machine.",
  timedOutWaitingForFreshDeviceStatusAnchorsWere:
    "Délai dépassé en attendant un état à jour de la machine. Les repères n’ont pas été lus.",
  timedOutWaitingForFreshDeviceStatusNoCommand:
    "Délai dépassé en attendant un état à jour de la machine. Aucune commande n’a été envoyée.",
  timedOutWaitingForFreshDeviceStatusNoHeight:
    "Délai dépassé en attendant un état à jour de la machine. Aucune demande de carte de hauteurs n’a été envoyée.",
  timedOutWaitingForFreshDeviceStatusNoPlay:
    "Délai dépassé en attendant un état à jour de la machine. Aucune commande de lancement n’a été envoyée.",
  timedOutWaitingForFreshDeviceStatusTheAnchors:
    "Délai dépassé en attendant un état à jour de la machine. Les repères n’ont pas été modifiés.",
  timedOutWaitingForFreshDeviceStatusTheClock:
    "Délai dépassé en attendant un état à jour de la machine. L’horloge n’a pas été lue.",
  timedOutWaitingForFreshDeviceStatusTheLine:
    "Délai dépassé en attendant un état à jour de la machine. La ligne n’a pas été envoyée.",
  timedOutWaitingForFreshDeviceStatusTheSwitches:
    "Délai dépassé en attendant un état à jour de la machine. Les contacts n’ont pas été lus.",
  tip: "{{n0}} de pointe",
  tipDiameter: "diamètre de pointe",
  tipLength: "longueur de pointe",
  tipLong: "{{n0}} de pointe, longueur {{n1}}",
  tipLongNanoBlue: "{{n0}} de pointe, longueur {{n1}}, Nano Blue",
  tipShank: "{{n0}} de pointe, queue {{n1}}",
  titanium: "Titane",
  titaniumV2: "{{n0}}, titane",
  toggleSidebar: "Afficher ou masquer le panneau latéral",
  tooBigExpectedToBe: "Valeur trop grande : {{p1}} au plus",
  tooBigExpectedToBeV2: "Valeur trop grande : moins de {{p1}} attendu",
  tooBigExpectedToHaveCharacters: "Texte trop long : {{p1}} caractères au plus",
  tooBigExpectedToHaveItems: "Liste trop longue : {{p1}} éléments au plus",
  tooManyHeightMaps: "Trop de cartes de hauteurs.",
  tooManyIncorrectCodesClickConnectToOpenspindleIn:
    "Trop de codes incorrects. Cliquez sur Connect to OpenSpindle dans Fusion 360 pour obtenir un nouveau code.",
  tooManyResolutions: "Trop de résolutions.",
  tooManySourceLinesToCombine: "Trop de lignes source à combiner.",
  tooSmallExpectedToBe: "Valeur trop petite : {{p1}} au moins",
  tooSmallExpectedToBeV2: "Valeur trop petite : plus de {{p1}} attendu",
  tooSmallExpectedToHaveCharacters:
    "Texte trop court : {{p1}} caractères au moins",
  tooSmallExpectedToHaveItems: "Liste trop courte : {{p1}} éléments au moins",
  tool: "Outil",
  toolAssigned: "Outil attribué",
  toolCalibrationFailed: "Échec de la mesure de l’outil",
  toolChange: "Changement d’outil",
  toolChangerHomingFailed: "Échec de la prise d’origine du changeur d’outils",
  toolConfirmationRequiresAToolChangeWaitWithThe:
    "Confirmer l’outil exige une attente de changement d’outil, la broche arrêtée.",
  toolContainsInvalidJsonValues:
    "L’outil {{p0}} contient des valeurs JSON non valides.",
  toolHasNoFusionType: "L’outil {{p0}} n’a pas de type Fusion.",
  toolInTheLibrary: "Outil dans la bibliothèque",
  toolInstalled: "Outil en place",
  toolInstalledV2: "outil installé",
  toolIsNotAnObject: "L’outil {{p0}} n’est pas un objet.",
  toolLengthOffsetsG43: "Décalages de longueur d’outil (G43)",
  toolLibrariesMustBeOrSmaller:
    "Une bibliothèque d’outils doit faire {{p0}} au plus.",
  toolLibrariesMustHaveOfJsonOrLess:
    "Une bibliothèque d’outils doit contenir {{p0}} de JSON au plus.",
  toolLibrary: "Bibliothèque d’outils",
  toolLibraryExceeds10000Tools:
    "La bibliothèque d’outils dépasse 10 000 outils.",
  toolLibraryV2: "bibliothèque d’outils",
  toolMissing: "Outil manquant",
  toolModelUnavailable: "Modèle de l’outil indisponible.",
  toolNumbersMustBeIntegersFrom0Through999999:
    "Les numéros d’outil doivent être des entiers de 0 à 999999.",
  toolT: "outil T{{n0}}",
  toolTV2: "Outil T{{n0}}",
  toolV2: "outil",
  toolV3: "Outil {{n0}}",
  toolpath: "Parcours {{n0}}",
  toolpathBackLeft: "Parcours, arrière gauche",
  toolpathBackRight: "Parcours, arrière droit",
  toolpathCenter: "Parcours, centre",
  toolpathFrontLeft: "Parcours, avant gauche",
  toolpathFrontRight: "Parcours, avant droit",
  top: "Dessus",
  topCenter: "Centre du dessus",
  topCenterV2: "{{p0}} · centre du dessus{{p1}}",
  topClamp: "Bride",
  topClampV2: "Bride {{n0}}",
  touchOff: "Mesure par contact",
  touchOffAfterTheProbeGrid: "Mesure par contact après la grille de palpage",
  touchOffAnchorsRead: "Repères de la mesure par contact lus",
  touchOffClearOfTheCornerFound: "Mesure par contact à l’écart du coin trouvé",
  touchOffPointOnTheStock: "Point de contact sur la matière",
  touchOffStockSize: "Taille de la matière pour la mesure par contact",
  touchOffV2: "mesurer par contact",
  touchProbingRequiresATouchOffOperationActiveT0:
    "Le palpage par contact exige une opération de mesure par contact, T0 ou T9999 actif, la broche arrêtée et G21 G91.",
  touchesDownWithTheProbeFromWhereItIs:
    "Descend avec la sonde depuis sa position ou un repère enregistré, vite puis lentement, et règle le Z pièce au contact.",
  touchesMustBeG382WithADownwardZ:
    "Les contacts doivent être des G38.2 avec un Z descendant de 10 000 mm au plus et un F positif.",
  traceAnOutline: "tracer un contour",
  traceFeed: "Avance du tracé",
  traceTheEdgesOfThePlatesWorkAreaBefore:
    "Tracer les bords de la zone de travail de la plaque avant de couper.",
  tracesThePlatesWorkAreaOrChosenEdgesOf:
    "Trace la zone de travail de la plaque, ou des bords choisis de sa matière et de ses montages, avec le pointeur de la sonde.",
  triangleCount: "nombre de triangles",
  triangularEngravingBit: "Fraise à graver triangulaire {{n0}}",
  triangularPyramidEngravingBitSoldInA10Piece:
    "Fraise à graver en pyramide triangulaire, vendue par lot de 10. Angle total de 30° (demi-angle de 15°) ; pointe de 0,1 mm ; queue de 1/8 de pouce. FoxAlien cite à la fois du carbure ultrafin et de l’acier de qualité : la matière n’est donc pas précisée. Les longueurs et le nombre de goujures ne sont pas précisés. Les réglages de coupe PCB viennent d’un utilisateur. Le diamètre de coupe de 0,1 mm est à la pointe ; une coupe s’élargit avec la profondeur, de 2 × profondeur × tan 15°.",
  tryAgain: "Réessayer",
  typeACommandToSend: "Tapez une commande à envoyer.",
  unavailableOperation: "Opération indisponible",
  unclosedCommentCorrectTheSourceBeforeCombiningIt:
    "Commentaire non fermé ; corrigez la source avant de la combiner.",
  unclosedStepComment: "Commentaire STEP non fermé.",
  unclosedStepString: "Texte STEP non fermé.",
  unclosedStepStringEscape: "Échappement de texte STEP non fermé.",
  uncoated: "Sans revêtement",
  undefined: "rien",
  unexpectedActuatorIdentity: "Identité de l’actionneur inattendue.",
  unexpectedConfigurationBlockSequence:
    "Suite de blocs de configuration inattendue.",
  unexpectedConfigurationDownloadResponse:
    "Réponse inattendue pendant le téléchargement de la configuration.",
  unexpectedDataAfterTheStepNcProject:
    "Données inattendues après le projet STEP-NC.",
  unexpectedFileTransferResponse: "Réponse de transfert de fichier inattendue.",
  unexpectedTool: "Outil inattendu",
  unexpectedUploadBlockSequence: "Suite de blocs d’envoi inattendue.",
  unknownInterior: "Intérieur inconnu",
  unlock: "Déverrouiller",
  unlockClearsAnAlarmTheMachineIsNotIn:
    "Déverrouiller efface une alarme ; la machine n’est pas en alarme.",
  unlockV2: "déverrouillage",
  unmatchedCommentDelimiterCorrectTheSourceBeforeCombiningIt:
    "Délimiteur de commentaire sans correspondance ; corrigez la source avant de la combiner.",
  unreadable: "Illisible.",
  unreadableStockEntriesWereDropped:
    "{{p0}} matières illisibles ont été écartées.",
  unreadableToolsWereDroppedFromTheLibrary:
    "{{p0}} outils illisibles ont été écartés de la bibliothèque.",
  unrecognizedKey: "Clé inconnue : {{p0}}",
  unrecognizedKeys: "Clés inconnues : {{p0}}",
  unspecified: "Non précisé",
  unspecifiedMaterial: "Matière non précisée",
  unspecifiedV2: "non précisé",
  unstableReference: "Référence instable",
  unsupportedDeviceModel: "Modèle de machine non pris en charge.",
  unsupportedNativeToolLibraryVersionOrUnits:
    "Version ou unités de bibliothèque d’outils non prises en charge.",
  unsupportedOrInvalidOpenspindleSetupDefinition:
    "Définition de préparation OpenSpindle non prise en charge ou non valide.",
  unsupportedProbingStrategy: "Stratégie de palpage non prise en charge.",
  unsupportedStepStringEscape: "Échappement de texte STEP non pris en charge.",
  untitledPreset: "Préréglage sans titre",
  untitledTool: "Outil sans titre",
  upCutEndMill: "Fraise montante {{n0}}",
  updateOpenspindleBridgeFromThisOpenspindleAppThenRestart:
    "Mettez à jour OpenSpindle Bridge depuis cette application OpenSpindle, puis redémarrez le complément dans Fusion 360 et reconnectez-vous.",
  uploadedFileChecksumDoesNotMatch:
    "La somme de contrôle du fichier envoyé ne correspond pas.",
  uploadedFileReadbackDiffersFromTheSelectedProgram:
    "La relecture du fichier envoyé diffère du programme choisi.",
  uploadedFileReadbackIsIncomplete:
    "La relecture du fichier envoyé est incomplète.",
  upperDiameter: "diamètre supérieur",
  upperRadius: "rayon supérieur",
  useAPrivateLinkLocalOrLoopbackIpv4Address:
    "Utilisez une adresse IPv4 privée, de lien local ou de bouclage.",
  useAtMost128Characters: "Utilisez 128 caractères au plus.",
  useLettersDigitsAndDashes:
    "Utilisez des lettres, des chiffres et des tirets.",
  useReadAnchorsToLoadTheConnectedDevicesCurrent:
    "Utilisez Lire les repères pour charger les repères enregistrés par la machine connectée avant d’exécuter.",
  useReadAnchorsToLoadThisPlatesConnectedDevice:
    "Utilisez Lire les repères pour charger les réglages de la machine connectée de cette plaque avant d’exécuter.",
  useReadDeviceInThePlatesOrigin:
    "Utilisez Lire la machine dans l’origine de la plaque.",
  useStopToInterruptMachineMotion:
    "Utilisez Arrêter pour interrompre un mouvement de la machine.",
  usesAToolThatIsNoLongerInThe:
    "{{p0}} utilise un outil qui n’est plus dans la bibliothèque.",
  usesATransportChecksum: "utilise une somme de contrôle de transport",
  usesCompressionMethodNotStoredOrDeflate:
    "{{p0}} utilise la méthode de compression {{p1}}, ni stockée ni deflate.",
  vBit: "Fraise en V {{n0}}",
  vacuum: "Aspiration",
  vacuumFollowsSpindle: "L’aspiration suit la broche",
  vacuumFollowsSpindleV2: "aspiration liée à la broche",
  vacuumV2: "aspiration",
  wait: "En attente",
  waitingForActuatorStatus: "En attente de l’état de l’actionneur.",
  waitingForDeviceStatusBeforeReadingTheConfiguration:
    "En attente de l’état de la machine avant de lire la configuration.",
  waitingForDeviceStatusBeforeSavingTheConfiguration:
    "En attente de l’état de la machine avant d’enregistrer la configuration.",
  waitingForDeviceStatusBeforeWritingTheConfiguration:
    "En attente de l’état de la machine avant d’écrire la configuration.",
  waitingForFreshDeviceStatus: "En attente d’un état à jour de la machine.",
  waitingForStatus: "En attente de l’état",
  waitingForTheDeviceToReportAReleasedEmergency:
    "En attente que la machine signale l’arrêt d’urgence relâché.",
  waitingForTheDeviceToReportTheSpindleState:
    "En attente que la machine signale l’état de la broche.",
  warningBoardDimensionsUnknownGcodeForDrillingWillBe:
    "Attention : dimensions de la carte inconnues. Le G-code de perçage sera probablement mal aligné.",
  wasNotPlottedFromTheBoardsBottomLeftCorner:
    "n’a pas été tracé depuis le coin inférieur gauche de la carte",
  wasNotPlottedFromTheBoardsBottomLeftCornerV2:
    "{{p0}} n’a pas été tracé depuis le coin inférieur gauche de la carte.",
  wasNotUpdated: "{{p0}} : pas de mise à jour : {{p1}}",
  wasPlottedFromKicadsPageOriginRatherThanThe:
    "a été tracé depuis l’origine de la page de KiCad et non depuis l’origine du fichier de perçage/placement",
  wasPlottedFromKicadsPageOriginRatherThanTheV2:
    "{{p0}} a été tracé depuis l’origine de la page de KiCad et non depuis l’origine du fichier de perçage/placement.",
  wasSavedByANewerVersionOfOpenspindle:
    "{{p0}} : enregistré par une version plus récente d’OpenSpindle.",
  whenAnOutcomeIsUnknownNothingButStopGoes:
    "Quand un résultat est inconnu, seul Arrêter reste possible jusqu’à ce qu’un arrêt soit confirmé ou que la machine soit reconnectée. Réinitialiser non plus, car la reconnexion lèverait le blocage sans vérification.",
  whenTheMachineDidNotConfirmAStopNothing:
    "Quand la machine n’a pas confirmé un arrêt, seul Arrêter reste possible jusqu’à ce qu’un arrêt soit confirmé ou que la machine soit reconnectée.",
  whileAProgramStreamsOnlyStopResetReadsAnd:
    "Pendant qu’un programme s’exécute, seuls passent Arrêter, Réinitialiser, les lectures et les commandes qu’un travail accepte en cours. Une modification des réglages de la machine n’est pas remise à plus tard, pas plus qu’une ligne tapée.",
  width: "Largeur",
  wiredTouchProbeWithIts18ShankAdapter:
    "Sonde filaire avec son adaptateur de queue 1/8″ monté.",
  withTheEStopPressedTheMotorsAreOff:
    "Avec l’arrêt d’urgence enfoncé, les moteurs sont coupés : rien ne bouge, et la prise d’origine échoue. Une machine déjà arrêtée garde l’alarme qu’elle avait, qui peut indiquer une autre cause.",
  withinControlLimits: "Dans les limites de commande",
  wood: "Bois",
  woodMdfSignFoam: "BOIS/MDF/MOUSSE D’ENSEIGNE",
  woodV2: "bois",
  woodV3: "BOIS",
  words: "Mots",
  workLight: "Éclairage de travail",
  workLightBrightness: "Luminosité de l’éclairage de travail",
  workLightBrightnessRequiresAnIdleMachineWithNo:
    "Régler la luminosité de l’éclairage exige une machine au repos, sans programme en cours.",
  workLightBrightnessV2: "luminosité de l’éclairage",
  workLightCouldNotBeTurnedOff: "L’éclairage de travail n’a pas pu être éteint",
  workLightV2: "éclairage",
  workOrigin: "Origine pièce",
  workOriginAnchorUnchanged: "Repère de l’origine pièce inchangé",
  workOriginAnchorsLoaded: "Repères de l’origine pièce chargés",
  workOriginAnchorsRead: "Repères de l’origine pièce lus",
  workZIsSetOnlyAsG10L20P0:
    "Le Z pièce ne se règle que par G10 L20 P0 avec un Z borné.",
  workZSetBeforeAProbeGridIsExact:
    "Un Z pièce réglé avant une grille de palpage n’est exact que là où la grille commence.",
  workZSetBy3dProbingBeforeAProbe:
    "Un Z pièce réglé par palpage 3D avant une grille de palpage n’est exact que là où la grille commence.",
  workspaceDefaults: "Réglages par défaut de l’espace de travail",
  wouldCutWithTheProbeAssignACuttingTool:
    "{{p0}} couperait avec la sonde ; attribuez un outil de coupe.",
  writingAnchors: "Écriture des repères",
  writingTheAnchorsStoppedBecauseTheDeviceIsNo:
    "L’écriture des repères s’est arrêtée car la machine n’est plus au repos.",
  wrongProbeResult: "Ce n’est pas le bon résultat de sonde",
  wrongRun: "Ce n’est pas la bonne exécution",
  xAndY: "X et Y",
  xMotorError: "Erreur du moteur X",
  xOnly: "X seulement",
  xProbePoints: "Points de palpage X",
  xYAndZ: "X, Y et Z",
  yMotorError: "Erreur du moteur Y",
  yOnly: "Y seulement",
  yProbePoints: "Points de palpage Y",
  z1MdfBed: "Plateau MDF",
  z1MdfBedV2: "Plateau MDF {{n0}}",
  z1Simulator: "Simulateur Z1",
  zHeightProbing: "Palpage de la hauteur Z",
  zMotorError: "Erreur du moteur Z",
  zOnly: "Z seulement",
  zProbeZ1Firmware: "Sonde Z (firmware Z1)",
  zSurface: "Surface Z",
}
