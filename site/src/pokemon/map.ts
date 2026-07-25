import { GYMS } from './gyms';
import type { Dir, MapObject, TileCode } from './types';

/**
 * A loose, playable read of the Pacific Northwest: the Salish Sea and Puget
 * Sound down the west edge, I-5 running north-south, the Cascade crest with
 * its passes to the east, and the Columbia across the south.
 *
 * The map is built in code rather than hand-drawn so the towns in gyms.ts stay
 * the single source of truth for where everything sits.
 */
export const MAP_W = 44;
export const MAP_H = 70;

const WALKABLE = new Set<TileCode>(['.', ',', 'f', 'y', '=', 'u', 'n', 'b', 'D', 'q', 'd']);

type Grid = TileCode[][];

/** Deterministic scatter — the coastline and forests look the same every load. */
let seed = 20260725;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

function inBounds(x: number, y: number) {
  return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
}

function rect(grid: Grid, x0: number, y0: number, x1: number, y1: number, code: TileCode) {
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (inBounds(x, y)) grid[y][x] = code;
    }
  }
}

/** Rough ellipse with a ragged edge, for coastlines and massifs. */
function blob(grid: Grid, cx: number, cy: number, rx: number, ry: number, code: TileCode) {
  for (let y = cy - ry; y <= cy + ry; y += 1) {
    for (let x = cx - rx; x <= cx + rx; x += 1) {
      if (!inBounds(x, y)) continue;
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1 - 0.2 * rnd()) grid[y][x] = code;
    }
  }
}

function scatter(grid: Grid, x0: number, y0: number, x1: number, y1: number, code: TileCode, density: number) {
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!inBounds(x, y)) continue;
      if (grid[y][x] === '.' && rnd() < density) grid[y][x] = code;
    }
  }
}

/** Highways bridge whatever water they cross. */
function road(grid: Grid, x0: number, y0: number, x1: number, y1: number) {
  const dx = Math.sign(x1 - x0);
  const dy = Math.sign(y1 - y0);
  let x = x0;
  let y = y0;
  for (;;) {
    if (inBounds(x, y)) grid[y][x] = grid[y][x] === '~' ? 'b' : '=';
    if (x === x1 && y === y1) break;
    if (x !== x1) x += dx;
    else y += dy;
  }
}

/** Two roof rows over a wall row, with the door punched at `x`. */
function building(grid: Grid, x: number, y: number, halfWidth: number) {
  rect(grid, x - halfWidth, y - 2, x + halfWidth, y - 2, 'R');
  rect(grid, x - halfWidth, y - 1, x + halfWidth, y - 1, 'r');
  rect(grid, x - halfWidth, y, x + halfWidth, y, 'w');
  grid[y][x] = 'd';
}

function buildMap(): Grid {
  const grid: Grid = Array.from({ length: MAP_H }, () => Array.from({ length: MAP_W }, () => '.' as TileCode));

  // --- terrain ----------------------------------------------------------
  scatter(grid, 0, 0, MAP_W - 1, MAP_H - 1, '#', 0.16);

  // Water: the open Pacific, the Salish Sea, Puget Sound, Lake Washington
  // and the Columbia.
  rect(grid, 0, 0, 2, MAP_H - 1, '~');
  blob(grid, 6, 16, 6, 11, '~'); // Salish Sea / Strait
  blob(grid, 6, 34, 4, 10, '~'); // Puget Sound
  blob(grid, 6, 46, 3, 6, '~'); // south sound
  blob(grid, 19, 34, 2, 5, '~'); // Lake Washington
  rect(grid, 3, 53, MAP_W - 1, 54, '~'); // the Columbia
  scatter(grid, 3, 6, 12, 50, 'q', 0.06); // odd spits of beach

  // Cascade crest, the volcanoes, and the dry side east of it.
  blob(grid, 27, 4, 8, 4, 'M'); // Coast Mountains above Whistler
  blob(grid, 30, 13, 5, 3, 'M'); // Baker massif
  blob(grid, 34, 26, 4, 5, 'M'); // crest at Stevens
  blob(grid, 35, 35, 4, 5, 'M'); // crest at Snoqualmie
  blob(grid, 26, 44, 4, 3, 'M'); // Rainier
  blob(grid, 35, 46, 4, 6, 'M'); // south crest
  blob(grid, 31, 64, 4, 3, 'M'); // Hood
  rect(grid, 39, 8, MAP_W - 1, 52, 'y'); // sage country

  // Snow caps on everything high.
  blob(grid, 27, 4, 5, 2, 'n');
  blob(grid, 30, 13, 3, 2, 'n');
  blob(grid, 26, 44, 2, 1, 'n');
  blob(grid, 31, 64, 2, 1, 'n');
  scatter(grid, 22, 2, 36, 10, 'n', 0.4);
  scatter(grid, 28, 22, 34, 38, 'n', 0.3);
  scatter(grid, 22, 60, 32, 67, 'n', 0.35);

  // --- routes -----------------------------------------------------------
  // Laid before the roads and towns so nothing paves over a building later.
  rect(grid, 14, 20, 17, 24, ','); // route 1: north of Seattle
  rect(grid, 15, 28, 18, 31, ',');
  rect(grid, 20, 46, 24, 50, ','); // route 2: the foothills
  rect(grid, 14, 48, 18, 52, ',');
  rect(grid, 16, 60, 22, 63, ','); // route 3: the Gorge
  scatter(grid, 12, 14, 20, 16, 'f', 0.2);
  scatter(grid, 14, 55, 26, 57, 'f', 0.15);

  // Ledges you can only drop southbound, coming down out of the passes.
  rect(grid, 28, 29, 33, 29, 'L');
  rect(grid, 22, 10, 25, 10, 'L');

  // --- highways ---------------------------------------------------------
  road(grid, 26, 5, 26, 12); // Sea to Sky
  road(grid, 26, 12, 17, 12);
  road(grid, 17, 12, 17, 17);
  road(grid, 17, 17, 13, 17);
  road(grid, 13, 17, 13, 58); // I-5, border to the Columbia
  road(grid, 13, 17, 27, 17); // SR-542 to Baker
  road(grid, 13, 26, 31, 26); // US-2 to Stevens
  road(grid, 13, 34, 41, 34); // I-90 to Snoqualmie and over the crest
  road(grid, 41, 34, 41, 52); // down the dry side to the Gorge
  road(grid, 13, 45, 31, 45); // SR-410 to Crystal
  road(grid, 13, 58, 30, 58); // the Gorge road
  road(grid, 27, 58, 27, 65); // US-26 to Government Camp

  // --- Seattle ----------------------------------------------------------
  rect(grid, 11, 30, 21, 44, 'u');
  rect(grid, 11, 30, 12, 31, 't'); // a few downtown blocks
  rect(grid, 19, 30, 21, 31, 't');
  rect(grid, 19, 40, 20, 41, 't');
  rect(grid, 10, 36, 10, 38, 'q'); // the waterfront
  rect(grid, 7, 36, 9, 36, 'D'); // the piers
  rect(grid, 7, 39, 9, 39, 'D');
  rect(grid, 10, 33, 10, 42, 'u');

  // --- town aprons ------------------------------------------------------
  // Pavement that reaches the highway, so no town is stranded off-road.
  rect(grid, 12, 33, 18, 35, 'u'); // Seattle <-> I-5 / I-90
  rect(grid, 21, 34, 25, 36, 'u'); // Bellevue
  rect(grid, 9, 20, 13, 22, 'u'); // Bellingham
  rect(grid, 25, 17, 29, 19, 'u'); // Baker
  rect(grid, 29, 26, 33, 28, 'u'); // Stevens
  rect(grid, 28, 34, 32, 36, 'u'); // Snoqualmie
  rect(grid, 29, 45, 33, 47, 'u'); // Crystal
  rect(grid, 22, 7, 26, 9, 'u'); // Whistler
  rect(grid, 28, 58, 32, 60, 'u'); // Hood River
  rect(grid, 23, 65, 27, 66, 'u'); // Government Camp
  rect(grid, 38, 50, 42, 52, 'u'); // The Gorge

  // --- buildings, last so nothing paves over them -----------------------
  building(grid, 13, 38, 2); // the lab
  building(grid, 19, 38, 1); // the studio
  building(grid, 13, 43, 1); // home
  building(grid, 19, 44, 1); // contact center
  building(grid, 16, 42, 1); // SEA-TAC, the way out to the festival circuit
  grid[43][17] = 'p'; // street PC
  grid[41][18] = 'S'; // airport sign
  grid[35][11] = 'S'; // waterfront sign

  for (const gym of GYMS) {
    const { x, y } = gym.door;
    rect(grid, x - 2, y + 1, x + 2, y + 3, 'u');
    building(grid, x, y, 1);
    grid[y + 1][x - 2] = 'S';
  }

  return grid;
}

export const MAP: readonly TileCode[][] = buildMap();

export const PLAYER_START = { x: 16, y: 35 } as const;

const GYM_OBJECTS: MapObject[] = GYMS.flatMap((gym) => [
  {
    id: `gym-${gym.id}`,
    x: gym.door.x,
    y: gym.door.y,
    trigger: 'enter' as const,
    panel: 'gym' as const,
    gymId: gym.id,
    label: `${gym.town} GYM`,
  },
  {
    id: `sign-${gym.id}`,
    x: gym.door.x - 2,
    y: gym.door.y + 1,
    trigger: 'talk' as const,
    pages: [
      `${gym.town} GYM`,
      gym.intro,
      `TYPE: ${gym.type}\n${gym.subGyms.length} venue(s) inside.`,
    ],
  },
]);

export const OBJECTS: MapObject[] = [
  ...GYM_OBJECTS,
  { id: 'door-work', x: 13, y: 38, trigger: 'enter', panel: 'work', label: 'BUILD LAB' },
  { id: 'door-music', x: 19, y: 38, trigger: 'enter', panel: 'music', label: 'THE STUDIO' },
  { id: 'door-home', x: 13, y: 43, trigger: 'enter', panel: 'trainer', label: "MATT'S HOUSE" },
  { id: 'door-links', x: 19, y: 44, trigger: 'enter', panel: 'links', label: 'CONTACT CENTER' },
  {
    id: 'pc',
    x: 17,
    y: 43,
    trigger: 'talk',
    pages: ['MATT booted up the PC.', 'Every link lives in the MENU under LINKS.', 'MATT logged off.'],
  },
  {
    id: 'door-festivals',
    x: 16,
    y: 42,
    trigger: 'enter',
    panel: 'festivals',
    label: 'SEA-TAC',
  },
  {
    id: 'sign-airport',
    x: 18,
    y: 41,
    trigger: 'talk',
    pages: [
      'SEA-TAC INTERNATIONAL',
      'Gates to the FESTIVAL CIRCUIT.',
      'THE GORGE is a drive east on I-90.\nThe rest need a plane.',
    ],
  },
  {
    id: 'sign-seattle-piers',
    x: 11,
    y: 35,
    trigger: 'talk',
    pages: [
      'THE PIERS',
      'Open air on the water. Ferries going past\nmid-set.',
      'The SEATTLE GYM lists the rest of the rooms.',
    ],
  },
  {
    id: 'npc-rider',
    x: 30,
    y: 27,
    trigger: 'talk',
    npc: { facing: 'down', sprite: 'rider' },
    pages: [
      'Storm cycle came through last night!',
      'STEVENS is the home hill, but BAKER gets the\ndeepest snow in the lower 48.',
      'Every hill up here is a GYM. Go collect them.',
    ],
  },
  {
    id: 'npc-dj',
    x: 17,
    y: 33,
    trigger: 'talk',
    npc: { facing: 'right', sprite: 'dj' },
    pages: [
      'You hear that low end? That is MATT.',
      'SEATTLE has five rooms worth your night, and\nthe EASTSIDE has a couple more.',
      'The big fests are out of region. Fly out of\nSEA-TAC, south end of downtown.',
    ],
  },
];

const OBJECT_AT = new Map<string, MapObject>();
for (const obj of OBJECTS) OBJECT_AT.set(`${obj.x},${obj.y}`, obj);

export function objectAt(x: number, y: number): MapObject | undefined {
  return OBJECT_AT.get(`${x},${y}`);
}

export function tileAt(x: number, y: number): TileCode {
  return MAP[y]?.[x] ?? '#';
}

export function isWalkable(x: number, y: number): boolean {
  if (!inBounds(x, y)) return false;
  const obj = objectAt(x, y);
  if (obj && obj.trigger === 'talk') return false;
  return WALKABLE.has(tileAt(x, y));
}

/**
 * Ledges are one-way: you can only hop them heading south, clearing the ledge
 * tile itself and landing on the tile past it.
 */
export function canHopLedge(ledgeX: number, ledgeY: number, dir: Dir): boolean {
  return dir === 'down' && tileAt(ledgeX, ledgeY) === 'L' && isWalkable(ledgeX, ledgeY + 1);
}
