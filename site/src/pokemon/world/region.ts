/**
 * The hand-authored home region, laid over the generated world.
 *
 * The generator gives plausible terrain everywhere, but it does not know where
 * I-5 runs or which door is the studio. So the Pacific Northwest stays
 * hand-built, and gets stamped over the generated tiles at its real
 * coordinates: every town's door is projected straight from its real lat/lon
 * (see `world/anchor.ts`), so the distance and bearing between any two towns
 * on the map matches the real thing — walk from Seattle to Whistler and you
 * cover the same ground, at the same tile scale, as walking from Seattle to
 * the Gorge.
 *
 * Everything in here is authored in local region coordinates. `toWorld` and
 * `toLocal` are the only places local and world space meet.
 */

import { GYMS, GYM_BY_ID } from '../gyms';
import { flightLatLon, STATION_META } from '../transit';
import type { MapObject, TileCode } from '../types';
import { ORIGIN, REGION_H, REGION_W, toLocal, toWorld } from './anchor';
import { latToTileY, lonToTileX } from './geo';

export { REGION_W, REGION_H, ORIGIN, toWorld, toLocal };

/**
 * Local stations are projected from their real coordinate, same as the town
 * doors. At this tile scale (~6.6km/tile here) a short hop — a ferry
 * crossing, a gondola ride, two Link stops in the same neighbourhood — can
 * round to the same tile as its neighbour, or as the town door it sits next
 * to. Rather than override the real projection by hand, an unlucky landing
 * spirals out one tile at a time until it finds open ground, so the bearing
 * and rough distance from its true position are preserved as closely as the
 * grid allows.
 */
/** Every station that lives inside the hand-authored region (everything but a flight). */
const IS_LOCAL_STATION = (id: string) => id === 'seatac' || !id.startsWith('flight-');

const NUDGE_RING: Array<[number, number]> = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
  [2, 1],
  [-2, -1],
  [1, 2],
  [-1, -2],
  [2, -1],
  [-2, 1],
  [-1, 2],
  [1, -2],
];

function resolveLocalStations(): Map<string, { x: number; y: number }> {
  const taken = new Set<string>();
  for (const gym of GYMS) {
    taken.add(`${gym.door.x},${gym.door.y}`);
    taken.add(`${gym.door.x - 2},${gym.door.y + 1}`); // the gym's own sign
  }

  const resolved = new Map<string, { x: number; y: number }>();
  for (const meta of STATION_META) {
    if (!IS_LOCAL_STATION(meta.id)) continue;
    const ideal = toLocal(Math.round(lonToTileX(meta.lon!)), Math.round(latToTileY(meta.lat!)));
    let placed = ideal;
    for (const [dx, dy] of NUDGE_RING) {
      const candidate = { x: ideal.x + dx, y: ideal.y + dy };
      const key = `${candidate.x},${candidate.y}`;
      if (!taken.has(key)) {
        placed = candidate;
        taken.add(key);
        break;
      }
    }
    resolved.set(meta.id, placed);
  }
  return resolved;
}

/** Every local station's authored position, resolved once and reused everywhere. */
const LOCAL_STATION_POS = resolveLocalStations();

function stationLocal(id: string): { x: number; y: number } {
  const pos = LOCAL_STATION_POS.get(id);
  if (!pos) throw new Error(`no local position resolved for station ${id}`);
  return pos;
}

/**
 * A flight destination's gate tile — the real coordinate, nudged one tile off
 * the festival's own signpost so the two are separately interactable. Talk
 * objects (which this is) are solid, so this is never where the player is
 * teleported — see `stationLanding`.
 */
function flightGateTile(stationId: string): { x: number; y: number } {
  const { lat, lon } = flightLatLon(stationId)!;
  return { x: Math.round(lonToTileX(lon)), y: Math.round(latToTileY(lat)) + 1 };
}

/**
 * Where a traveler is actually dropped: one tile south of the gate, facing
 * it. Every station — ferry dock, station platform, gondola, flight gate —
 * is a solid `talk` object, so arriving anywhere but adjacent to it would
 * either overlap something solid or (for a flight, landing who-knows-where in
 * the generated world) risk stranding the player next to unwalkable terrain.
 * Landing pre-faced at a fixed offset sidesteps both: the return trip is
 * always just "press A", no walking required.
 */
function stationLanding(gate: { x: number; y: number }): { x: number; y: number } {
  return { x: gate.x, y: gate.y + 1 };
}

export function inRegion(worldX: number, worldY: number): boolean {
  const { x, y } = toLocal(worldX, worldY);
  return x >= 0 && y >= 0 && x < REGION_W && y < REGION_H;
}

type Grid = TileCode[][];

/** Deterministic scatter — the coastline and forests look the same every load. */
let seed = 20260725;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

function inBounds(x: number, y: number) {
  return x >= 0 && y >= 0 && x < REGION_W && y < REGION_H;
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

/** Highways bridge whatever water they cross. Elbows once, toward the target. */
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

/** Rail, offset a couple tiles from the road it parallels so the two read as separate corridors. */
function rail(grid: Grid, x0: number, y0: number, x1: number, y1: number) {
  const dx = Math.sign(x1 - x0);
  const dy = Math.sign(y1 - y0);
  let x = x0;
  let y = y0;
  for (;;) {
    if (inBounds(x, y) && grid[y][x] !== '~') grid[y][x] = 'H';
    if (x === x1 && y === y1) break;
    if (x !== x1) x += dx;
    else y += dy;
  }
}

/** A river/coastline as a polyline through waypoints — carves through anything. */
function river(grid: Grid, points: Array<[number, number]>) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const dx = Math.sign(x1 - x0);
    const dy = Math.sign(y1 - y0);
    let x = x0;
    let y = y0;
    for (;;) {
      if (inBounds(x, y)) grid[y][x] = '~';
      if (inBounds(x - 1, y) && grid[y][x - 1] !== '~') grid[y][x - 1] = 'q';
      if (inBounds(x + 1, y) && grid[y][x + 1] !== '~') grid[y][x + 1] = 'q';
      if (x === x1 && y === y1) break;
      if (x !== x1) x += dx;
      else y += dy;
    }
  }
}

/** Two roof rows over a wall row, with the door punched at `x`. */
function building(grid: Grid, x: number, y: number, halfWidth: number) {
  rect(grid, x - halfWidth, y - 2, x + halfWidth, y - 2, 'R');
  rect(grid, x - halfWidth, y - 1, x + halfWidth, y - 1, 'r');
  rect(grid, x - halfWidth, y, x + halfWidth, y, 'w');
  grid[y][x] = 'd';
}

/**
 * The Cascade crest runs close to true north-south through this whole
 * region — real longitude ~-121.5, roughly 9-10 tiles east of Seattle at
 * this latitude — so a near-constant line is enough to sort towns onto the
 * wet west slope or the dry east side without hand-placing every ridge.
 */
const CREST_X = 28;

function buildRegion(): Grid {
  const grid: Grid = Array.from({ length: REGION_H }, () =>
    Array.from({ length: REGION_W }, () => '.' as TileCode),
  );

  const door = (id: string) => GYM_BY_ID.get(id)!.door;

  // --- base terrain -------------------------------------------------------
  scatter(grid, 0, 0, REGION_W - 1, REGION_H - 1, '#', 0.16);

  // Dry side east of the crest — the sage country the Gorge sits in.
  rect(grid, CREST_X + 5, 0, REGION_W - 1, REGION_H - 1, 'y');

  // --- Cascade crest: mountains and snow caps around each pass/peak town --
  const ranges: Array<{ near: string; dx: number; dy: number; rx: number; ry: number }> = [
    { near: 'whistler', dx: 3, dy: -3, rx: 9, ry: 4 }, // Coast Mountains
    { near: 'baker', dx: 3, dy: -3, rx: 5, ry: 3 },
    { near: 'stevens', dx: 3, dy: 1, rx: 4, ry: 5 },
    { near: 'snoqualmie', dx: 5, dy: 2, rx: 4, ry: 5 },
    { near: 'crystal', dx: -5, dy: -1, rx: 4, ry: 3 }, // Rainier
    { near: 'hood-river', dx: 4, dy: 3, rx: 4, ry: 4 }, // Hood
  ];
  for (const r of ranges) {
    const d = door(r.near);
    blob(grid, d.x + r.dx, d.y + r.dy, r.rx, r.ry, 'M');
    blob(grid, d.x + r.dx, d.y + r.dy, Math.max(1, r.rx - 3), Math.max(1, r.ry - 2), 'n');
    if (inBounds(d.x + r.dx, d.y + r.dy)) grid[d.y + r.dy][d.x + r.dx] = 'P'; // the summit itself
  }
  scatter(grid, CREST_X - 8, 0, CREST_X + 10, REGION_H - 1, 'n', 0.12);

  // --- Seattle-area water: the Salish Sea, Puget Sound, Lake Washington --
  const sea = door('seattle');
  rect(grid, 0, 0, 2, REGION_H - 1, '~'); // the open Pacific
  blob(grid, sea.x - 10, sea.y - 16, 6, 11, '~'); // Salish Sea / Strait
  blob(grid, sea.x - 10, sea.y + 2, 4, 10, '~'); // Puget Sound
  blob(grid, sea.x - 10, sea.y + 14, 3, 6, '~'); // south sound
  blob(grid, sea.x + 3, sea.y + 2, 2, 5, '~'); // Lake Washington
  scatter(grid, 3, sea.y - 26, 12, sea.y + 18, 'q', 0.06);

  // --- the Columbia: down out of the sage past the Gorge, through Hood River
  const gorge = door('gorge');
  const hoodRiver = door('hood-river');
  river(grid, [
    [REGION_W - 1, gorge.y + 1],
    [gorge.x, gorge.y + 1],
    [gorge.x - 6, gorge.y + 7],
    [hoodRiver.x + 10, hoodRiver.y - 6],
    [hoodRiver.x + 6, hoodRiver.y],
    [hoodRiver.x - 2, hoodRiver.y + 1],
    [hoodRiver.x - 6, hoodRiver.y + 2],
    [hoodRiver.x - 10, hoodRiver.y + 3],
    [0, hoodRiver.y + 4],
  ]);

  // --- highways: elbowed connections between real town positions ---------
  const highways: Array<[string, string]> = [
    ['bellingham', 'whistler'],
    ['bellingham', 'baker'],
    ['bellingham', 'seattle'],
    ['seattle', 'bellevue'],
    ['bellevue', 'snoqualmie'],
    ['snoqualmie', 'gorge'],
    ['seattle', 'stevens'],
    ['seattle', 'crystal'],
    ['crystal', 'hood-river'],
    ['hood-river', 'govy'],
  ];
  for (const [a, b] of highways) {
    const from = door(a);
    const to = door(b);
    road(grid, from.x, from.y, to.x, to.y);
  }

  // The Cascades corridor: rail running the same spine as I-5, offset east
  // of it so the two read as distinct lines rather than tracing each other.
  const bham = door('bellingham');
  rail(grid, bham.x + 2, bham.y, sea.x + 2, sea.y);
  rail(grid, sea.x + 2, sea.y, sea.x + 2, sea.y + 10);

  // --- Seattle itself ------------------------------------------------------
  rect(grid, sea.x - 7, sea.y - 22, sea.x + 3, sea.y - 8, 'u');
  rect(grid, sea.x - 7, sea.y - 22, sea.x - 6, sea.y - 21, 't'); // a few downtown blocks
  rect(grid, sea.x + 1, sea.y - 22, sea.x + 3, sea.y - 21, 't');
  rect(grid, sea.x + 1, sea.y - 12, sea.x + 2, sea.y - 11, 't');
  rect(grid, sea.x - 8, sea.y - 16, sea.x - 8, sea.y - 14, 'q'); // the waterfront
  rect(grid, sea.x - 11, sea.y - 16, sea.x - 9, sea.y - 16, 'D'); // the piers
  rect(grid, sea.x - 11, sea.y - 13, sea.x - 9, sea.y - 13, 'D');
  rect(grid, sea.x - 8, sea.y - 19, sea.x - 8, sea.y - 10, 'u');

  // Pavement that reaches the highway, so no town is stranded off-road.
  rect(grid, sea.x - 6, sea.y - 19, sea.x, sea.y - 17, 'u'); // Seattle <-> I-5 / I-90
  for (const gym of GYMS) {
    if (gym.id === 'seattle') continue;
    const d = gym.door;
    rect(grid, d.x - 2, d.y - 1, d.x + 2, d.y + 1, 'u'); // town apron
  }

  // --- buildings, last so nothing paves over them -------------------------
  building(grid, sea.x - 5, sea.y - 14, 2); // the lab
  building(grid, sea.x + 1, sea.y - 14, 1); // the studio
  building(grid, sea.x - 5, sea.y - 9, 1); // home
  building(grid, sea.x + 1, sea.y - 8, 1); // contact center
  building(grid, sea.x - 2, sea.y - 10, 1); // SEA-TAC, the way out to the festival circuit
  grid[sea.y - 9][sea.x - 1] = 'p'; // street PC
  grid[sea.y - 11][sea.x] = 'S'; // airport sign
  grid[sea.y - 17][sea.x - 7] = 'S'; // waterfront sign

  for (const gym of GYMS) {
    const { x, y } = gym.door;
    rect(grid, x - 2, y + 1, x + 2, y + 3, 'u');
    building(grid, x, y, 1);
    grid[y + 1][x - 2] = 'S';
  }

  // --- transit stations: a small platform wherever a line stops ----------
  for (const meta of STATION_META) {
    if (!IS_LOCAL_STATION(meta.id)) continue; // flights land out in the generated world
    const { x, y } = stationLocal(meta.id);
    rect(grid, x - 1, y, x + 1, y + 1, 'u'); // the platform, and the spot travelers land on
    grid[y][x] = 'S';
  }

  return grid;
}

const REGION: readonly TileCode[][] = buildRegion();

/** Authored tile at a world coordinate, or undefined outside the region. */
export function regionTileAt(worldX: number, worldY: number): TileCode | undefined {
  const { x, y } = toLocal(worldX, worldY);
  return REGION[y]?.[x];
}

/** The authored grid in local coordinates, for the region view on the map. */
export function regionGrid(): readonly TileCode[][] {
  return REGION;
}

/* --- objects -------------------------------------------------------------- */

const LOCAL_OBJECTS: MapObject[] = [
  ...GYMS.flatMap((gym) => [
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
      pages: [`${gym.town} GYM`, gym.intro, `TYPE: ${gym.type}\n${gym.subGyms.length} venue(s) inside.`],
    },
  ]),
];

/** Seattle's door, once, for the handful of non-gym home-base buildings. */
const SEATTLE_DOOR = GYM_BY_ID.get('seattle')!.door;

LOCAL_OBJECTS.push(
  { id: 'door-work', x: SEATTLE_DOOR.x - 5, y: SEATTLE_DOOR.y - 14, trigger: 'enter', panel: 'work', label: 'BUILD LAB' },
  { id: 'door-music', x: SEATTLE_DOOR.x + 1, y: SEATTLE_DOOR.y - 14, trigger: 'enter', panel: 'music', label: 'THE STUDIO' },
  { id: 'door-home', x: SEATTLE_DOOR.x - 5, y: SEATTLE_DOOR.y - 9, trigger: 'enter', panel: 'trainer', label: "MATT'S HOUSE" },
  { id: 'door-links', x: SEATTLE_DOOR.x + 1, y: SEATTLE_DOOR.y - 8, trigger: 'enter', panel: 'links', label: 'CONTACT CENTER' },
  {
    id: 'pc',
    x: SEATTLE_DOOR.x - 1,
    y: SEATTLE_DOOR.y - 9,
    trigger: 'talk',
    pages: ['MATT booted up the PC.', 'Every link lives in the MENU under LINKS.', 'MATT logged off.'],
  },
  { id: 'door-festivals', x: SEATTLE_DOOR.x - 2, y: SEATTLE_DOOR.y - 10, trigger: 'enter', panel: 'festivals', label: 'SEA-TAC' },
  {
    id: 'sign-airport',
    x: SEATTLE_DOOR.x,
    y: SEATTLE_DOOR.y - 11,
    trigger: 'talk',
    pages: [
      'SEA-TAC INTERNATIONAL',
      'Gates to the FESTIVAL CIRCUIT.',
      'THE GORGE is a drive east on I-90.\nThe rest need a plane.',
    ],
  },
  {
    id: 'sign-seattle-piers',
    x: SEATTLE_DOOR.x - 7,
    y: SEATTLE_DOOR.y - 17,
    trigger: 'talk',
    pages: [
      'THE PIERS',
      'Open air on the water. Ferries going past\nmid-set.',
      'The SEATTLE GYM lists the rest of the rooms.',
    ],
  },
  {
    id: 'npc-rider',
    x: GYM_BY_ID.get('stevens')!.door.x - 1,
    y: GYM_BY_ID.get('stevens')!.door.y - 3,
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
    x: SEATTLE_DOOR.x - 1,
    y: SEATTLE_DOOR.y - 19,
    trigger: 'talk',
    npc: { facing: 'right', sprite: 'dj' },
    pages: [
      'You hear that low end? That is MATT.',
      'SEATTLE has five rooms worth your night, and\nthe EASTSIDE has a couple more.',
      'The big fests are out of region. Fly out of\nSEA-TAC, south end of downtown.',
    ],
  },
);

for (const meta of STATION_META) {
  if (!IS_LOCAL_STATION(meta.id)) continue;
  const { x, y } = stationLocal(meta.id);
  LOCAL_OBJECTS.push({
    id: `station-${meta.id}`,
    x,
    y,
    trigger: 'talk',
    panel: 'transit',
    stationId: meta.id,
    label: meta.name,
  });
}

/** The authored objects, lifted into world coordinates. */
export const REGION_OBJECTS: MapObject[] = LOCAL_OBJECTS.map((obj) => ({
  ...obj,
  ...toWorld(obj.x, obj.y),
}));

/** Flight gates: real coordinates out in the generated world, not the authored region. */
export const FLIGHT_OBJECTS: MapObject[] = STATION_META
  .filter((s) => !IS_LOCAL_STATION(s.id))
  .map((s) => ({
    id: `station-${s.id}`,
    ...flightGateTile(s.id),
    trigger: 'talk' as const,
    panel: 'transit' as const,
    stationId: s.id,
    label: s.name,
  }));

/** Every station's landing spot in world space — one tile south of its gate, facing up. */
export const STATION_POS: Map<string, { x: number; y: number }> = new Map(
  STATION_META.map((meta) => {
    const gate = IS_LOCAL_STATION(meta.id) ? stationLocal(meta.id) : flightGateTile(meta.id);
    const landing = stationLanding(gate);
    return [meta.id, IS_LOCAL_STATION(meta.id) ? toWorld(landing.x, landing.y) : landing];
  }),
);

/** Where a new game starts: the street outside the house in Seattle. */
export const REGION_START = toWorld(SEATTLE_DOOR.x - 1, SEATTLE_DOOR.y - 3);
