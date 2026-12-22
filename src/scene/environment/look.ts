import { NeutralToneMapping } from "three";
import { ToneMappingMode } from "postprocessing";

/** Keeps the colours of the decors as they are; only highlights are rolled off. */
export const TONE_MAPPING = NeutralToneMapping;
export const TONE_MAPPING_MODE = ToneMappingMode.NEUTRAL;
export const EXPOSURE = 1;

/** Paper-like surroundings of the cut-open flat. */
export const PAPER = "#d9d6d0";
/** Top of the sky in `textures/view.jpg`. */
export const SKY = "#b9c4d2";
