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
  components/   *.tsx + co-located *.module.scss, one component per file
  hooks/        useScrollReveal (fade-in on scroll), useLightbox (photo viewer state)
  data/         typed content (photos, work entries, links)
  types/        shared interfaces
  styles/       _variables.scss (design tokens), _mixins.scss, global.scss
```
