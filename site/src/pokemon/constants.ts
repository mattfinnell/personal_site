/** Logical GBA screen: 240x160 at 16px tiles = 15x10 tiles visible. */
export const TILE = 16;
export const VIEW_W = 240;
export const VIEW_H = 160;

/** Movement feel — Emerald walks a tile in ~8 frames at 60fps. */
export const STEP_MS = 150;
export const HOP_MS = 260;
export const TURN_MS = 70;

/** Chance of a wild encounter per step taken in tall grass. */
export const ENCOUNTER_CHANCE = 0.14;

/** Typewriter speed for dialog text, ms per character. */
export const TEXT_SPEED_MS = 26;
