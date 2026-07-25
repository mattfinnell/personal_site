# Matt Finnell — Personal Site

React + TypeScript + SCSS, built with Vite. Static single-page site, one component per file (`src/components/`), CSS Modules for scoping.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
```

## Build

```bash
npm run build     # type-checks (tsc -b) then outputs to dist/
npm run preview   # serve the dist/ build locally
```

## Structure

```
src/
  pokemon/      the Emerald-style overworld shell rendered by App (this branch)
  components/   *.tsx + co-located *.module.scss, one component per file
  hooks/        useScrollReveal (fade-in on scroll), useLightbox (photo viewer state)
  data/         typed content (photos, work entries, links)
  types/        shared interfaces
  styles/       _variables.scss (design tokens), _mixins.scss, global.scss
```

## Pokémon experiment (`src/pokemon/`)

The site is presented as a GBA-era overworld: a 240×160 logical screen scaled up
as one unit, tile-grid movement, and the site's content behind doors and menus.
The map is a loose read of the Pacific Northwest — Puget Sound and the Salish
Sea down the west edge, I-5 north-south, the Cascade crest and its passes east,
the Columbia across the south.

```
pokemon/
  PokemonWorld.tsx   root state machine (title / world / dialog / menu / panel)
  gyms.ts            towns, their venues, badges and map coordinates — the content source
  festivals.ts       the festival circuit (the "elite four"), reached from SEA-TAC
  map.ts             tile grid + interactive objects, generated from gyms.ts
  usePlayer.ts       rAF walk loop — tile stepping, tap-to-turn, one-way ledge hops
  useInput.ts        keyboard + touch, held directions vs. discrete presses
  TileLayer.tsx      the map, drawn once from smooth CSS-gradient tiles
  characters.tsx     vector "toy figurine" sprites (Link's Awakening remake look)
  panels/            region map, gym pages, WORK, SNOW, MUSIC, LINKS, TRAINER CARD
```

**Gyms.** Each town is a gym and each venue inside it is a sub-gym. Walking
through a gym door opens that town's page and earns its badge, tracked on the
trainer card and in MENU → GYMS. Towns are positioned by the `door` coordinate
in `gyms.ts`; `map.ts` stamps the building, sign and pavement around it, so
moving a town is a one-line change. The SNOW page derives its list from the
gyms carrying a `days` value — no second copy of the hills.

**The circuit.** The big festivals are the elite four, in `festivals.ts` and
shown under MENU → CIRCUIT or by walking into SEA-TAC in south downtown. THE
GORGE is the one with an actual map location — take I-90 east over the crest
into the sage and follow it south to the Columbia.

**Art direction.** Characters and tiles both aim at the Link's Awakening remake's
toy-diorama look: soft vertical shading, rounded props with contact shadows, and
a vignette standing in for the tilt-shift. Nothing is nearest-neighbour scaled —
the world is smooth, and only the UI boxes and their pixel font stay crisp.

**Region map.** `M` opens a full-screen map of the region at any time (also
MENU → MAP, or the MAP button on touch). It draws the tile grid as flat colour —
run-length merged per row, so ~950 rects instead of 3080 — marks every town
(filled once its badge is earned) and pulses a marker on your current tile.

Controls: arrows/WASD move, `Z`/`Enter`/`Space` = A, `X` = B, `Esc` = START menu,
`M` = region map.
Touch players get an on-screen D-pad. Work, links and photo content still comes
from `src/data/`, shared with the scrolling site.
