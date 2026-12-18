# Playly

**Find your crew. Play anything.** A sports partner and pickup-game matching MVP.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4. No backend: data persists in `localStorage`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks:

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint (next/core-web-vitals + typescript)
npm run build      # static export to out/
npm run preview    # serve out/ on http://localhost:3001
```

## Deploy (free)

The app builds to static files in `out/` (`output: "export"` in `next.config.ts`), so any static host works. Neither option below needs a card.

**Vercel (auto-deploy on every push)**

1. Push this repo to GitHub (a private repo is fine).
2. On vercel.com, sign up with GitHub (Hobby plan).
3. **Add New → Project**, pick the repo, click **Deploy**. The defaults are correct (framework: Next.js).
4. You get `https://<project>.vercel.app`. Every push to `main` redeploys; other branches get preview URLs.

Vercel Hobby is for non-commercial use. That's fine for a beta or demo; move to Pro or Cloudflare once Playly earns money.

**Cloudflare Pages (no GitHub needed)**

1. `npm run build`
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Upload assets**.
3. Drag in the `out` folder. You get `https://<project>.pages.dev`.

Or connect the GitHub repo there, with build command `npm run build` and output directory `out`.

**Demo note:** each visitor gets their own copy of the data (localStorage). Shared, live data needs a backend (see below).

## Structure

```
src/
  app/            layout, page, global styles/theme tokens, favicon (icon.svg)
  components/
    discover/     Hero, FilterBar, MatchCard
    match/        HostMatchDrawer, MatchDetailDrawer, MatchChat
    players/      PlayerDirectory, PlayerCard
    profile/      ProfileDrawer
    layout/       Header, BottomNav
    providers/    PlaylyProvider (app state + actions via the repository)
    ui/           Drawer, Button, Chip, Field, Avatar, Badges, Logo, Toast
  data/           catalog (labels, sports), seed (players, matches, comments)
  hooks/          usePersistentState, useTheme, useNow
  lib/            matching (score, filters), validation, repository interface,
                  localRepository (localStorage adapter), format helpers
  types/          domain types
```

## Swapping in Firebase / Supabase

UI components never touch storage directly. They call `PlaylyProvider`, which
calls a `PlaylyRepository` (`src/lib/repository.ts`). To change the backend:

1. Implement `PlaylyRepository` (e.g. `FirestoreRepository`) returning the types in `src/types`.
2. Return it from `getRepository()` in `src/lib/localRepository.ts`.

A client-side Firestore adapter works with the static export. Remove `output: "export"` only if you add server features (API routes, server actions, SSR).

`src/lib/matching.ts` is pure, so it can also run server-side.

## Match score

`computeMatchScore(player, match)` is deterministic (no clock, no randomness):

| Factor | Weight | Rule |
| ------ | -----: | ---- |
| Sport  | 40 | Player lists the sport |
| Skill  | 25 | Same level = full, one step off = half, "Any level" = full |
| Time   | 20 | Start slot (morning/daytime/evening/weekend) overlaps availability; flexible host = 70% |
| Format | 15 | Preferred format = full, otherwise 40% |

Edit your profile (avatar, top right) and the scores update.

## Demo notes

- Seed matches are generated relative to the first load, so there's always something today and this weekend. Reset from the profile drawer.
- Invite links (`/?match=<id>`) open the match drawer directly.
