# ApexFit

A Muslim-focused fitness web app, built Pakistan-first for Muslims globally.

## Features
- Schedule-based gym workouts, pure bodyweight home workouts, and Balance Mode (gym + home days)
- Real progressive overload — the app prescribes both weight (kg) and reps
- Proper support for serious 6-day-per-week gym training, with day 7 as rest + cheat day
- Multi-country halal diet plans (breakfast, lunch, dinner, snacks), same-daily or daily-changing diet choice
- Allergy-aware meal and recipe filtering (egg, dairy, peanuts, tree nuts, gluten, soy, fish, shellfish, sesame)
- 30-recipe library with Recipe of the Day, favourites and filters
- Settings: Light / Dark / System theme, weekly or every-2-weeks weigh-in that recalibrates calories and prescribed kg
- Face tab: 5-minute face-exercise routine with dated photo gallery and before/after comparison

## Tech
React + TypeScript client, TypeScript server actions, Drizzle SQL migrations.

## Project structure
- `client/` — React + TypeScript front end (`client/src/App.tsx` is the main app, with workout/food data and exercise media references alongside it)
- `server/` — TypeScript server actions and the database schema (`server/src/`)
- `drizzle/` — SQL migrations, applied in filename order
- `ASSETS.md` — binary exercise clips and photos that are not part of this source snapshot

## Development
Use Bun 1.3.10, the version pinned in `package.json` (`packageManager`).
The package scripts in `package.json` are:

- `bun run typecheck` — type-checks both the client and the server
- `bun run build` — builds the server actions and the client bundle
- `bun run build:server` / `bun run build:client` — build either side on its own

Note: this snapshot depends on an internal runtime package that is not
published, so it is shared for reading and portfolio purposes rather than as a
standalone installable project.

## Notes
- Exercise clips and photos are binary assets and are listed in `ASSETS.md`; they are not part of this initial source snapshot.
- This is a portfolio snapshot of the app source. Personal data, accounts and credentials are not included.

Built by Muhammad Tayyab ([@tabi-malikx](https://github.com/tabi-malikx)).
