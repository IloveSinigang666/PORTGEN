export { Document, DocumentStyles } from "./Document";
export { SectionSwitch } from "./SectionSwitch";
export { Intro, CSS_INTRO_PRESETS } from "./intro/Intro";
export {
  EFFECT_MODULES,
  initEffects,
  moduleFor,
  type EffectModule,
} from "./effects";
export { resetIntroSession } from "./motion/intro";
export { renderMarkdown, isSafeHref } from "./markdown";
export { motionSlotProps, type MotionSlotProps } from "./motion/attrs";
export { AnimatedText } from "./motion/text";
export { formatStat, countAttrs, type CountAttrs } from "./motion/numbers";
export {
  MOTION_PRESETS,
  SLOT_KINDS,
  presetsForSlot,
  presetById,
  SPLIT_PRESETS,
  registryIds,
  type MotionPresetMeta,
  type MotionSlotKind,
  type MotionCategory,
} from "./motion/registry";
export {
  initMotion,
  replayMotion,
  finishMotion,
  toggleTheme,
} from "./motion/runtime";
export {
  rendererCss,
  TOKEN_PROPERTIES_CSS,
  TOKEN_DEFAULTS_CSS,
  BASE_CSS,
  COMPONENTS_CSS,
  MOTION_CSS,
  INTRO_CSS,
  EFFECTS_CSS,
} from "./styles";
export type { DocumentProps, SectionProps, RenderMode } from "./types";
