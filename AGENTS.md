# Snack Randomizer

## Run and verify

- Match GitHub Pages CI with Node 24: `npm ci`, then `npm run dev` for the Vite dev server.
- Run `npm test` and `npm run build` separately. The build runs `tsc` before Vite; Pages CI only runs the build and deploys `dist/`.
- Focus Vitest with `npm test -- src/main.test.ts -t 'imports only new names'` (omit `-t` for the whole file). `src/main.test.ts` uses Happy DOM, mounts the actual `index.html` markup, and reimports `src/main.ts` after resetting modules.
- After changes that affect the built app, run `npm run package` to refresh the tracked standalone `randomizer.html` from `dist/index.html`. Edit `index.html` and `src/` as sources. Vite inlines JS/CSS and disables `public/`; preserve file-URL use by bundling assets through source imports (such as `?inline` for SVGs).

## Where changes go

- `index.html` loads `src/main.ts`, which handles startup, URL imports, and renderer wiring. `src/model.ts` owns draw eligibility, round state, and slice placement; the renderers consume that state. The roster is saved to localStorage, while the round is in memory. Reads still support the legacy `cake-randomizer:*` keys; writes use `snack-randomizer:*`.
- Register new cakes in `src/cake-renderer.ts`. Keep slice SVGs and theme CSS in `src/cakes/<cake>/`, reuse `src/cakes/render-slices.ts`, and add translated `labelKey` values to both dictionaries in `src/I18N.ts`.
