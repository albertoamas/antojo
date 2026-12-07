# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Antojo is a university project (Gerencia de las TIC) for Tarija, Bolivia: users search for a **dish** (not a restaurant) and get dishes ranked by dish rating and price. Restaurants publish dishes for free. Everything — code identifiers, comments, UI text, docs, commit messages — is in **Spanish**; keep it that way.

- `docs/` — project documentation by phase (01–08 + anexos). Requirement IDs used in code comments (`RF-xx`, `RN-xx`, `RNF-xx`) are defined in `docs/05-ingenieria-de-requisitos.md`; architecture and the implemented-requirements table are in `docs/06-desarrollo-mvp.md`. Update those docs when a change affects requirements or architecture.
- `mvp/` — the app: React 19 + Vite 8 + Tailwind CSS 4 + Supabase, deployed to Vercel as a PWA. Plain JSX (no TypeScript).

## Commands (run inside `mvp/`)

```bash
npm install
npm run dev            # http://localhost:5173  (add `-- --host` to test from a phone on the LAN)
npm run build          # output in dist/
npm run preview
npm run lint           # oxlint (config: .oxlintrc.json)
```

There is no test suite. Requires `mvp/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`); `src/lib/supabase.js` throws at startup if they are missing. Only the publishable key may ever be used in the frontend.

## Architecture

**No custom backend.** The browser talks directly to Supabase via `supabase-js`; all authorization lives in Postgres RLS. The frontend's role checks (`esRestaurante`, `esAdmin` in `src/context/AuthContext.jsx`) only decide what UI to show — never rely on them for security; any permission change must be made in SQL policies.

**Database (`mvp/supabase/*.sql`)** — plain SQL scripts run manually in the Supabase SQL Editor, in numeric order (no migration tool, no Supabase CLI). `01_esquema.sql` is written to run once on an empty project, so schema changes must be applied as new SQL by hand on an existing project and also reflected in `01_esquema.sql`. `02_datos_demo.sql` is the demo dataset (3 real Tarija restaurants, owner accounts inserted directly into `auth.users`/`auth.identities`); it truncates all restaurant data inside one transaction and is safe to re-run. The whole script is one `do $demo$` block (the Supabase SQL Editor does not keep `set_config` values between statements); the account password goes in its `clave` variable at run time and must never be committed. Key pieces:
- `public.platos_ranking` view (`security_invoker`): the ranking score = 70% Bayesian-adjusted rating (verified reviews weigh double) + 30% price index within the category. The frontend reads dishes from this view and sorts with `compararRanking` (`src/lib/ranking.js`), which puts dishes without reviews after rated ones.
- QR-verified reviews: the QR secret lives in `restaurante_qr` (visible only to the owner); a trigger in schema `private` (`private.verificar_resena`) sets `resenas.verificada`. The client never decides verification. Other triggers auto-create the QR on restaurant insert and stamp price-change dates.
- Owners cannot delete reviews (RN-06). Admin role = `app_metadata.rol = 'admin'` on `auth.users`, honored by policies.
- `eventos` table: anonymous inserts allowed, reads only by owners — `registrarEvento` (`src/lib/eventos.js`) intentionally does not `.select()` after insert.
- Storage bucket `fotos`: users upload only under their own folder; images are compressed to WebP client-side (`src/lib/fotos.js`). Realtime is enabled on `resenas` (live reviews on the dish page).

**Frontend (`mvp/src`)**
- `main.jsx`: `BrowserRouter` → `AuthProvider` → `ToastProvider` → `App`. Routes in `App.jsx`; the restaurant panel (`src/panel/`, heavy: Leaflet maps, Chart.js, QR) is lazy-loaded. Diner pages are in `src/pages/`.
- Dish limits per plan (RN-08) are enforced in the UI in `panel/TabPlatos.jsx` (`basico` 10, `basico_plus` 30, `pro` unlimited).
- Styling: Tailwind 4 with theme tokens in `src/index.css` `@theme` ("Vino y ají" palette: `vino`, `aji`, `vinedo`, `tinta`, `gris`, …) plus shared component classes and animations (`animar-*`). Use these tokens rather than raw colors.
- Home (`pages/Inicio.jsx`): any URL search param (even `?q=`) switches from the app-style landing (`pages/inicio/Portada.jsx`: categories, banners, horizontal shelves) to the results list (`pages/inicio/Resultados.jsx`: filter pills that open `HojaInferior` bottom sheets, results shown in batches with "Ver más"). The search input is rendered once in `Inicio.jsx` so it keeps focus across that switch.
- Mobile shell: `BarraInferior` tab bar (hidden on `/plato/*` and `/pitch*`, see `lib/rutas.js`); `App.jsx` reserves bottom space for it. The footer is desktop-only.
- iPhone rules: every input/select must be ≥16px (Safari zooms otherwise; enforced in `index.css`), avoid native `<select>` for filters (use `HojaInferior`), and keep `overflow-x: clip` on html/body so animations can't push the page sideways.
- PWA: `public/manifest.webmanifest` + `public/sw.js` (app shell precache, cache-first `/assets/`, network-first for public Supabase tables, stale-while-revalidate for photos). Bump `VERSION` in `sw.js` when changing it. Registered only in production (`src/lib/pwa.js`, which also exposes the update prompt and online status used by `EstadoApp`).
- Pitch decks are standalone HTML files in `public/pitch/` (served at `/pitch/<persona>.html`, outside React); `/pitch` lists them and `CronometroDemo` shows the demo timer after the last slide.
- `vercel.json`: SPA rewrite to `index.html` and headers for `sw.js` / manifest.

## Skills

`.claude/skills/` holds the skills used for development (registered in `skills-lock.json`): Supabase, Supabase Postgres best practices, Vercel React best practices, frontend-design, deploy-to-vercel.
