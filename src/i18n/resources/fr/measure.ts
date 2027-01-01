import type { UiResources } from "../en"

export const frMeasure: UiResources["measure"] = {
  reopen: {
    changed:
      "Taille, position, montages ou sonde modifiés. Recommencez la mesure.",
    delta: "Écart maximal de {{delta}} mm",
    missing:
      "Vérifiez la sonde, les ancrages et les montages avant de mesurer.",
    moved: "Déplacée",
    prepare: "Préparer le contrôle rapide",
    remeasure: "Remesurer {{name}}",
    resume: "Reprendre",
    same: "Inchangée",
    skip: "Continuer sans contrôler",
    summary:
      "Un coin par plaque accessible ({{count}} au total), {{duration}}.",
    title: "Contrôle rapide",
    unchecked: "Points de référence manquants",
    unreachable:
      "Aucun coin extérieur ne laisse assez de dégagement pour la sonde.",
    unverified: "Mesures d’avant, non vérifiées",
  },
  title: "Mesurer le plateau",
  description:
    "Palper chaque pièce du plateau : position, rotation, dimensions, découpes et hauteur.",
  running: "Une mesure est en cours : elle se suit dans l'onglet Mesurer.",
  close: "Fermer",
  run: "Mesurer le plateau",
  launch: "Lancer la mesure",
  stop: "Arrêter la mesure",
  again: "Mesurer à nouveau",
  outside: "Hors de cette mesure",
  minutes: "environ {{minutes}} min",
  noDuration: "durée inconnue",
  durationPending: "durée en cours de calcul",
  before: {
    prepare: "Préparer d’abord la mesure avec « Mesurer le plateau ».",
    ready: "Prêt à mesurer",
    planning: "Choix des points à toucher…",
    summary:
      "Programmes prévus : {{programs}}. Contacts : {{contacts}}. Durée : {{duration}}. Chaque programme est calculé d'après ce que le précédent a trouvé : il peut y en avoir un ou deux de plus ou de moins.",
    end: "Lancée maintenant, la mesure finirait vers {{time}}.",
    approval:
      "Un seul clic sur Lancer la mesure les lance tous. Arrêter reste disponible du début à la fin. À la première alarme ou au premier contact imprévu, tout s'arrête et rien ne repart.",
    probe:
      "La machine demande d'abord la sonde 3D : vérifiez qu'elle est dans la broche, droite et branchée.",
    screws:
      "Seuls le palpeur d'outil et ce qui figure dans le projet sont évités. Une vis, un câble ou un objet posé sur le plateau sans être dans le projet peut casser la sonde.",
    overlap:
      "{{one}} et {{two}} se recouvrent dans le projet : il manque une découpe à l'une des deux. Seuls leurs coins libres sont touchés ; la découpe reste non mesurée tant qu'elle n'est pas dessinée dans Préparer.",
    unreachable:
      "Rien ne peut être touché sans risque avec les pièces et les brides à ces places.",
    missing: "À régler d'abord",
    pieces: "Pièces",
    clamps: "Brides et vis",
    clampHolds: "Tient {{pieces}}",
    clampHoldsNone: "Au-dessus d'aucune pièce du projet",
  },
  missing: {
    "no-piece": "Aucun plateau n'a de brut à mesurer.",
    "no-probe":
      "La bibliothèque d'outils n'a pas de sonde 3D avec une bille et une forme connues.",
    "no-anchors": "Les ancrages de la machine n'ont pas été lus.",
    "devices-differ":
      "Les plateaux sont préparés pour des machines différentes.",
    unconfirmed:
      "Bride à confirmer : {{name}}. Sa place vient seulement de la photo, à comparer au plateau, à 4 mm près, avant de confirmer.",
    "off-hole":
      "{{name}} est mal placée : aucun trou de vis du plateau n'est sous sa lumière. Il faut la remettre sur sa vis.",
    unconfirmedScrew:
      "Vis à confirmer : {{name}}. Sa place vient seulement de la photo : elle doit être dans ce trou du plateau.",
    unconfirmedOther:
      "{{name}} : à confirmer. Sa place vient seulement de la photo, à comparer au plateau avant de confirmer.",
    confirm: "Confirmer",
    confirmAll: "J’ai comparé au plateau : confirmer les {{count}} places",
    prepare: "Ouvrir Préparer",
  },
  during: {
    planning: "Calcul du programme suivant…",
    waiting: "En attente : {{reason}}",
    stepEdges: "Bords : {{piece}}",
    stepCutouts: "Découpes : {{piece}}",
    stepTop: "Dessus : {{piece}}",
    contacts: "Points trouvés : {{found}} sur {{planned}}",
    minutes: "{{minutes}} min",
    duration: "{{hours}} h {{minutes}} min",
    unknown: "Temps écoulé : {{elapsed}}. Temps restant inconnu.",
    time: "Temps écoulé : {{elapsed}}. Temps restant : {{left}}. Fin à {{end}}.",
    edges: "Bords touchés : {{touched}} sur {{all}},",
    top: "dessus touché",
    noTop: "dessus pas touché",
  },
  after: {
    finished: "Mesure terminée",
    stopped: "Mesure arrêtée",
    kept_one:
      "{{count}} point gardé. Ce qui avait été trouvé est gardé ci-dessous. Rien ne repart tout seul.",
    kept_other:
      "{{count}} points gardés. Ce qui avait été trouvé est gardé ci-dessous. Rien ne repart tout seul.",
    probeSeen: "J’ai regardé la sonde : droite, intacte, elle ne touche rien",
    probeWorking: "La machine travaille encore",
    correctPlace: "Corriger la place d’une pièce ou d’une bride",
    checkProbe:
      "Avant de mesurer à nouveau, il faut contrôler la sonde et comprendre ce qu'elle a rencontré.",
    size: "Dimensions",
    moved: "Écart avec le projet",
    turn: "Rotation",
    top: "Dessus par rapport au plateau",
    topMeasured: "Dessus par rapport au plateau, mesuré",
    thicknessEntered: "Épaisseur, saisie et non mesurée",
    seeHeights: "Voir les hauteurs",
    heights: "Points touchés",
    slope: "Pente",
    flatness: "Planéité",
    cutout: "Découpe {{number}}",
    notMeasured: "pas mesuré",
    partly: "mesuré en partie",
    notTold: "pas connue",
    slopeNotTold: "pas connue : il faut trois touches écartées",
    flatnessNotTold: "pas connue : il faut quatre touches écartées",
    reliefView: "Relief du dessus, vu de biais",
    reliefSlider: "Grossissement du relief",
    reliefMagnified: "Relief grossi ×{{magnification}}.",
    extremes: "+ plus haut · − plus bas",
    point: "X {{x}}, Y {{y}} : {{height}} mm",
    insufficient:
      "Points trop peu nombreux ou trop alignés pour juger le dessus : il faut au moins quatre hauteurs, avec une pente et une planéité connues.",
    unevenTitle: "Les hauteurs diffèrent",
    uneven:
      "Le dessus varie de {{range}} mm entre les points touchés. Il y a peut-être un copeau sous la plaque.",
    flat: "Le dessus est à plat : ses hauteurs varient de {{range}} mm.",
    tiltedTitle: "La plaque semble bancale",
    tilted:
      "Côté le plus haut : {{side}}, avec {{range}} mm d'un bout à l'autre des points touchés.",
    tiltedCause:
      "Il y a peut-être un copeau dessous. Une plaque plus épaisse d'un côté donnerait les mêmes chiffres : la sonde ne voit pas le dessous.",
    irregularTitle: "Le dessus est irrégulier",
    irregular:
      "Ses hauteurs varient de {{range}} mm. Une gravure ou une bavure sous la sonde peut l'expliquer.",
    clean:
      "Nettoyage : desserrer ses brides, souffler les copeaux dessous et sur le plateau, reposer la plaque, resserrer, puis remesurer.",
    sideUnknown: "côté inconnu",
    sides: {
      left: "gauche",
      right: "droite",
      front: "avant",
      back: "arrière",
      "left-front": "coin avant gauche",
      "left-back": "coin arrière gauche",
      "right-front": "coin avant droit",
      "right-back": "coin arrière droit",
    },
    burr: "Bavure probable : à X {{x}}, Y {{y}}, la sonde a touché {{off}} mm avant le bord. Ce contact n'est pas compté.",
    nick: "Entaille probable : à X {{x}}, Y {{y}}, la sonde a touché {{off}} mm après le bord. Ce contact n'est pas compté.",
    turnKept:
      "La rotation de {{degrees}}° n'est pas reportée : il faut un troisième contact pour la confirmer. Les coins peuvent être décalés de {{shift}} mm.",
    turnTaken:
      "La pièce sera tournée de {{degrees}}° dans le projet. Les parcours d'usinage restent parallèles au plateau, soit jusqu'à {{shift}} mm d'écart aux coins.",
    skew: "Rotation pas connue : les dimensions peuvent être fausses de {{skew}} mm par degré de rotation.",
    thickness:
      "La sonde ne voit pas le dessous, elle ne mesure donc pas l'épaisseur : {{thickness}} mm est la valeur saisie, et le projet la garde. Le dessus a été trouvé à {{gap}} mm de la hauteur qu'elle donne.",
    unmeasured: "Pas mesurés",
    touchedOnce: "À vérifier avant d'usiner près de ces bords",
    touchedOnceWhy:
      "Ces bords de découpe n'ont été touchés qu'une fois : une bavure à cet endroit les décalerait.",
    apply: "Appliquer au projet",
    applied: "Appliqué au projet",
    changedSince:
      "Les plateaux ont changé depuis la mesure : il faut mesurer à nouveau pour appliquer.",
    nothing: "Rien n'a été mesuré à appliquer.",
  },
  stops: {
    job: "Le travail de la machine n'est pas allé au bout.",
    refused: "Le programme suivant n'a pas pu partir. {{reason}}",
    changed: "Les plateaux ont changé pendant la mesure.",
    connection: "La connexion à la machine a été perdue.",
    sensor: "La sonde n'a pas été mesurée au palpeur d'outil.",
    user: "Arrêtée à votre demande.",
    count: "{{found}} contacts reçus au lieu de {{expected}}.",
    wall: "{{piece}} : un contact est à {{off}} mm de l'endroit possible.",
    top: "{{piece}} : le dessus a été touché à {{off}} mm de la hauteur attendue.",
    crooked:
      "{{piece}} : les contacts d'un bord s'écartent de {{off}} mm d'une ligne droite.",
  },
  reasons: {
    obstacle: "la sonde passerait trop près de {{name}}",
    piece: "la sonde passerait trop près de la pièce {{name}}",
    sensor: "la sonde passerait trop près du palpeur d'outil",
    area: "hors de la zone de travail de la machine",
    thin: "la pièce est trop fine pour toucher ses côtés",
    corner: "il n'y a de la place que près d'un coin, qui peut être arrondi",
    path: "aucune descente sûre à côté",
    cutout:
      "{{name}} s'y trouve dans le projet : il manque une découpe à l'une des deux",
    stopped: "la mesure s'est arrêtée avant",
  },
  walls: {
    left: "bord gauche",
    right: "bord droit",
    front: "bord avant",
    back: "bord arrière",
    of: "Découpe {{number}}, {{side}}",
  },
  map: "Points à toucher sur le plateau",
  indicator: {
    openTab: "Ouvrir l’onglet Mesurer",
    running: "Mesure en cours",
  },
}
