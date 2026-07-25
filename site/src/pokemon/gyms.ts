/**
 * The region's gyms are real PNW towns; their sub-gyms are the venues and
 * hills inside them. Each town carries its real lat/lon, and `door` — the
 * tile the player steps on to enter — is projected straight from that
 * coordinate, so the distance between any two towns on the map is the real
 * distance between them (see `world/anchor.ts`).
 *
 * Venue blurbs are placeholder vibe copy — edit freely.
 */

import { localOf } from './world/anchor';

export interface SubGym {
  name: string;
  kind: string;
  note: string;
}

export interface Gym {
  id: string;
  town: string;
  /** Shown as the location banner when you walk into town. */
  region: string;
  badge: string;
  type: string;
  intro: string;
  /** Rough "how often am I there" reading for the SNOW page, 0-100. */
  days?: number;
  /** Real coordinate the door is projected from. */
  lat: number;
  lon: number;
  door: { x: number; y: number };
  subGyms: SubGym[];
}

/** Real coordinate in, authored door position out. */
function at(lat: number, lon: number) {
  return { lat, lon, door: localOf(lat, lon) };
}

const TBD: SubGym = {
  name: '- ADD VENUE -',
  kind: 'EMPTY SLOT',
  note: 'Reserved slot. Drop the spot into src/pokemon/gyms.ts.',
};

export const GYMS: Gym[] = [
  {
    id: 'whistler',
    town: 'WHISTLER',
    region: 'WHISTLER VILLAGE',
    badge: 'SEA TO SKY BADGE',
    type: 'ALPINE / LATE NIGHT',
    intro: 'North past the border, up the Sea to Sky. Ride all day, village all night.',
    days: 28,
    ...at(50.1163, -122.9574),
    subGyms: [
      { name: "GARFINKEL'S", kind: 'CLUB', note: 'Village institution. Big room, bigger night.' },
      { name: 'BUFFALO BILLS', kind: 'CLUB / DIVE', note: 'Across from the lifts. Never a quiet one.' },
      { name: 'MAXX FISH', kind: 'UNDERGROUND', note: 'Down the stairs, DJs until close.' },
      { name: 'GARIBALDI LIFT CO.', kind: 'APRES / BASE', note: 'Ski-in apres at the bottom of the hill.' },
      TBD,
    ],
  },
  {
    id: 'baker',
    town: 'MT BAKER',
    region: 'MT BAKER',
    badge: 'POWDER BADGE',
    type: 'SNOW',
    intro: 'The deepest snow in the lower 48. Steep, tight, and usually socked in.',
    days: 61,
    ...at(48.8572, -121.6819),
    subGyms: [{ name: 'CHAIR 9', kind: 'APRES / PIZZA', note: 'Down valley in Glacier. Boots off, pizza on.' }],
  },
  {
    id: 'bellingham',
    town: 'BELLINGHAM',
    region: 'BELLINGHAM',
    badge: 'NORTH SOUND BADGE',
    type: 'LIVE MUSIC',
    intro: 'Last real town before the border. College energy and live bands.',
    ...at(48.7519, -122.4787),
    subGyms: [{ name: 'WILD BUFFALO', kind: 'LIVE VENUE', note: 'Bands downtown, floor packed and sticky.' }],
  },
  {
    id: 'stevens',
    town: 'STEVENS PASS',
    region: 'STEVENS PASS',
    badge: 'SUMMIT BADGE',
    type: 'SNOW / HOME HILL',
    intro: 'The home hill. Trees, park, and night laps under the lights.',
    days: 92,
    ...at(47.7448, -121.0890),
    subGyms: [
      { name: 'FOGGY GOGGLE', kind: 'APRES / BASE', note: 'Base area. Wet gloves on the rail, first beer.' },
      { name: 'WHISTLING POST', kind: 'APRES / DIVE', note: 'Last stop before the drive back down.' },
    ],
  },
  {
    id: 'seattle',
    town: 'SEATTLE',
    region: 'SEATTLE',
    badge: 'SOUND BADGE',
    type: 'TECHNO / URBAN',
    intro: 'Home base. Build by day, play records by night, water on three sides.',
    ...at(47.6062, -122.3321),
    subGyms: [
      { name: 'MONKEY LOFT', kind: 'ROOFTOP / HOUSE', note: 'Sunset on the roof, deep house until dark.' },
      { name: 'KREMWERK', kind: 'UNDERGROUND', note: 'Down the stairs. Low ceiling, proper techno.' },
      { name: 'GAS WORKS', kind: 'OUTDOOR / PARK', note: 'Daylight sets with the skyline across the water.' },
      { name: 'VICE', kind: 'CLUB / LATE', note: 'Late doors, loud room, no natural light.' },
      { name: 'THE PIERS', kind: 'WATERFRONT', note: 'Open air on the water, ferries going past.' },
    ],
  },
  {
    id: 'bellevue',
    town: 'BELLEVUE',
    region: 'BELLEVUE',
    badge: 'EASTSIDE BADGE',
    type: 'COCKTAIL',
    intro: 'Across the bridge. Glass towers, and a couple of rooms worth the drive.',
    ...at(47.6101, -122.2015),
    subGyms: [
      { name: 'CIVILITY & UNREST', kind: 'COCKTAIL', note: 'Proper drinks, quiet enough to actually talk.' },
      { name: 'FORUM', kind: 'BAR / LATE', note: 'Eastside late night when the city is too far.' },
    ],
  },
  {
    id: 'snoqualmie',
    town: 'SNOQUALMIE',
    region: 'SNOQUALMIE PASS',
    badge: 'NIGHT LAP BADGE',
    type: 'SNOW',
    intro: 'Forty-five minutes from the door. Midweek night laps when it dumps.',
    days: 74,
    ...at(47.4232, -121.4128),
    subGyms: [TBD],
  },
  {
    id: 'crystal',
    town: 'CRYSTAL',
    region: 'CRYSTAL MOUNTAIN',
    badge: 'RIDGE BADGE',
    type: 'SNOW / BIG TERRAIN',
    intro: 'Rainier out the window. Big terrain days when the ridge opens.',
    days: 55,
    ...at(46.9367, -121.5049),
    subGyms: [TBD],
  },
  {
    id: 'gorge',
    town: 'THE GORGE',
    region: 'THE GORGE',
    badge: 'AMPHITHEATRE BADGE',
    type: 'FESTIVAL / DESERT',
    intro: 'Out past the crest in the sage. The best room in the country has no roof.',
    ...at(47.0006, -119.9931),
    subGyms: [
      {
        name: 'THE AMPHITHEATRE',
        kind: 'MAIN STAGE',
        note: 'Cliffs, the river below, and the sun going down behind the stage.',
      },
      {
        name: 'THE CAMPGROUND',
        kind: 'AFTER HOURS',
        note: 'The set that matters starts once the main stage is dark.',
      },
    ],
  },
  {
    id: 'hood-river',
    town: 'HOOD RIVER',
    region: 'HOOD RIVER',
    badge: 'WIND BADGE',
    type: 'WIND / RIVER',
    intro: 'The Gorge. Wind on the water, volcano at your back.',
    ...at(45.7054, -121.5215),
    subGyms: [TBD],
  },
  {
    id: 'govy',
    town: 'GOVERNMENT CAMP',
    region: 'GOVERNMENT CAMP',
    badge: 'VOLCANO BADGE',
    type: 'SNOW / SPRING PARK',
    intro: 'Base of Hood. Spring park, summer laps, and a basement bar.',
    days: 34,
    ...at(45.3007, -121.7548),
    subGyms: [{ name: 'RAT SKELLAR', kind: 'DIVE / BASEMENT', note: 'Down the stairs in Govy. Apres done right.' }],
  },
];

export const GYM_BY_ID = new Map(GYMS.map((gym) => [gym.id, gym]));

/** Town whose centre the player is standing near, for the location banner. */
export function regionAt(x: number, y: number): string | undefined {
  for (const gym of GYMS) {
    const dx = Math.abs(gym.door.x - x);
    const dy = Math.abs(gym.door.y - y);
    if (dx <= 5 && dy <= 5) return gym.region;
  }
  return undefined;
}
