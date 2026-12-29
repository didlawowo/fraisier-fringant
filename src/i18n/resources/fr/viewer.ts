import type { UiResources } from "../en"

/** Chaînes de la barre d’outils de la visionneuse 3D. */
export const frViewer: UiResources["viewer"] = {
  toolbar: {
    region: "Visionneuse 3D",
    view: "Vue",
    perspective: "Vue en perspective",
    top: "Vue de dessus",
    zoomIn: "Zoomer",
    zoomOut: "Dézoomer",
    fit: "Ajuster le plateau à la vue",
    lockView: "Figer la vue",
    unlockView: "Défiger la vue",
    oneBed: "Remettre les pièces sur un seul plateau",
    separatePieces: "Séparer les pièces",
    bedPicture: "Photo du plateau",
    recognition:
      "Reconnaissance du plateau · bleu pour la matière probable, rose pour les fixations possibles, orange pour les zones incertaines",
    style: "Style visuel",
    smooth: "Ombres lisses",
    edges: "Arêtes ombrées",
  },
}
