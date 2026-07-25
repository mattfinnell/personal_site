/**
 * The region's gyms are real PNW towns; their sub-gyms are the venues and
 * hills inside them. `door` is the tile the player steps on to enter — the map
 * builder stamps the building around it, so moving a town means moving one
 * coordinate here.
 *
 * Venue blurbs are placeholder vibe copy — edit freely.
 */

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
  door: { x: number; y: number };
  subGyms: SubGym[];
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
    door: { x: 24, y: 6 },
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
    door: { x: 27, y: 16 },
    subGyms: [{ name: 'CHAIR 9', kind: 'APRES / PIZZA', note: 'Down valley in Glacier. Boots off, pizza on.' }],
  },
  {
    id: 'bellingham',
    town: 'BELLINGHAM',
    region: 'BELLINGHAM',
    badge: 'NORTH SOUND BADGE',
    type: 'LIVE MUSIC',
    intro: 'Last real town before the border. College energy and live bands.',
    door: { x: 11, y: 19 },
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
    door: { x: 31, y: 25 },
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
    door: { x: 16, y: 32 },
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
    door: { x: 23, y: 33 },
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
    door: { x: 30, y: 33 },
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
    door: { x: 31, y: 44 },
    subGyms: [TBD],
  },
  {
    id: 'gorge',
    town: 'THE GORGE',
    region: 'THE GORGE',
    badge: 'AMPHITHEATRE BADGE',
    type: 'FESTIVAL / DESERT',
    intro: 'Out past the crest in the sage. The best room in the country has no roof.',
    door: { x: 40, y: 49 },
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
    door: { x: 30, y: 57 },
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
    door: { x: 25, y: 64 },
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
