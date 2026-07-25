/** Logical screen at 16px tiles: 24x16 tiles visible (was 15x10 at 240x160). */
export const TILE = 16;
export const VIEW_W = 384;
export const VIEW_H = 256;

/** Movement feel — Emerald walks a tile in ~8 frames at 60fps. */
export const STEP_MS = 150;
export const HOP_MS = 260;
export const TURN_MS = 70;

/** Chance of a wild encounter per step taken in tall grass. */
export const ENCOUNTER_CHANCE = 0.14;

/** How many tiles out from shore the swim ability reaches before it turns you back. */
export const SWIM_RANGE = 5;

/** Typewriter speed for dialog text, ms per character. */
export const TEXT_SPEED_MS = 26;
