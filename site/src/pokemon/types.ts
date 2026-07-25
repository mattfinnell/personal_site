export type Dir = 'up' | 'down' | 'left' | 'right';

export type PanelId = 'work' | 'snow' | 'music' | 'links' | 'trainer' | 'gym' | 'gymList' | 'festivals' | 'map';

/** Single-character tile codes used by the region map. */
export type TileCode =
  | '#' // tree
  | '.' // grass
  | ',' // tall grass
  | 'f' // flowers
  | 'y' // dry sage (east of the crest)
  | '=' // highway
  | 'u' // town pavement
  | 't' // city block (solid)
  | 'n' // snow
  | 'M' // rock / mountain (solid)
  | 'L' // ledge (hop south only)
  | '~' // water
  | 'b' // bridge
  | 'D' // pier deck
  | 'q' // beach
  | 'w' // building wall
  | 'r' // roof
  | 'R' // roof ridge
  | 'd' // door
  | 'S' // sign
  | 'p'; // pc terminal

export interface MapObject {
  id: string;
  x: number;
  y: number;
  /** `talk` objects respond to A, `enter` objects fire when stepped on. */
  trigger: 'talk' | 'enter';
  label?: string;
  pages?: string[];
  panel?: PanelId;
  /** Set on gym doors — tells the gym panel which town to show. */
  gymId?: string;
  npc?: NpcLook;
}

export interface NpcLook {
  facing: Dir;
  sprite: 'rider' | 'dj';
}

export interface PlayerState {
  x: number;
  y: number;
  dir: Dir;
  /** Pixel offset from the tile origin while a step is in flight. */
  offsetX: number;
  offsetY: number;
  frame: number;
  moving: boolean;
  hopping: boolean;
  /** Vertical lift of a ledge hop, in px — the shadow cancels this out. */
  arc: number;
}
