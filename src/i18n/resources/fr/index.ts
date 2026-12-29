import type { UiResources } from "../en"
import { frCommon } from "./common"
import { frDesignRules } from "./designRules"
import { frDevice } from "./device"
import { frFusion360 } from "./fusion360"
import { frGcode } from "./gcode"
import { frGlossary } from "./glossary"
import { frHistory } from "./history"
import { frJob } from "./job"
import { frMeasure } from "./measure"
import { frMenu } from "./menu"
import { frMessages } from "./messages"
import { frModels } from "./models"
import { frNative } from "./native"
import { frPcb } from "./pcb"
import { frPrepare } from "./prepare"
import { frProbing } from "./probing"
import { frSettings } from "./settings"
import { frShell } from "./shell"
import { frTools } from "./tools"
import { frViewer } from "./viewer"

/** Every string the interface shows in French; typed as the English shape so no key can be missed. */
export const frResources: UiResources = {
  settings: frSettings,
  menu: frMenu,
  shell: frShell,
  job: frJob,
  prepare: frPrepare,
  probing: frProbing,
  device: frDevice,
  native: frNative,
  pcb: frPcb,
  common: frCommon,
  fusion360: frFusion360,
  models: frModels,
  tools: frTools,
  viewer: frViewer,
  glossary: frGlossary,
  history: frHistory,
  designRules: frDesignRules,
  measure: frMeasure,
  messages: frMessages,
  gcode: frGcode,
}
