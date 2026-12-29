import type { UiResources } from "../en"

/** Textes de la frise des versions et de sa fenêtre. */
export const frHistory: UiResources["history"] = {
  title: "Historique des versions",
  description: "Plaques enregistrées, branches et variantes.",
  open: "Historique",
  save: "Enregistrer la version actuelle",
  saved: "Version enregistrée",
  saveFailed: "La version n’a pas pu être enregistrée.",
  autoPhoto: "Photo",
  autoMeasure: "Mesure",
  limit:
    "Le projet contient déjà 50 versions. La modification a été appliquée sans nouvelle version automatique.",
  empty:
    "Aucune version enregistrée. Enregistrez les plaques actuelles pour commencer l’historique.",
  current: "Actuelle",
  from: "De {{name}}",
  return: "Revenir à cette version",
  variant: "Créer une variante",
  variantName: "{{name}} — variante",
  rename: "Renommer",
  name: "Nom de la version",
  remove: "Supprimer la version",
  deleteTitle: "Supprimer cette version ?",
  deleteDescription:
    "Ses variantes seront rattachées à sa version parente. Les plaques affichées ne changent pas.",
  cancel: "Annuler",
  confirmDelete: "Supprimer",
  confirmReturn: "Revenir quand même",
  differences: "Différences avec les plaques actuelles",
  noDifferences: "Les plaques sont identiques.",
  added: "Ajoutée",
  removed: "Supprimée",
  changed: "Modifiée",
  unchanged: "Inchangée",
  probeWarning:
    "Cette version contient des opérations de palpage ou des relevés de sonde. Revenir change les plaques ; vérifiez la sonde et les mesures avant de relancer.",
  running:
    "Les modifications des versions sont indisponibles pendant l’exécution d’un usinage ou d’une mesure.",
  close: "Fermer",
  returnFailed: "Impossible de revenir à cette version.",
  removeFailed: "La version n’a pas pu être supprimée.",
  renameFailed: "La version n’a pas pu être renommée.",
  noSelection: "Choisissez une version.",
  branch: "Variante",
}
