# MakeCode Games

MakeCode Games brings forward and organizes games created by the [MakeCode Arcade](https://arcade.makecode.com) community. Games are ingested from the MakeCode forums, indexed for search, and presented here so they're easier to browse and discover. Be sure to visit the forums to comment on games and leave reactions.

This project is not developed, affiliated with, or endorsed by Microsoft, the owner of MakeCode Arcade.

## Tech stack

- [Next.js](https://nextjs.org) (App Router)
- [Supabase](https://supabase.com) for the database and auth
- [Algolia](https://www.algolia.com) for search
- [Tailwind CSS](https://tailwindcss.com)
- [Vitest](https://vitest.dev) + Testing Library for tests

## Getting started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Copy the environment example and fill in your own values:

   ```bash
   cp .env.local.example .env.local
   ```

   You'll need a Supabase project (URL, service role key, anon key) and an Algolia application (app ID, search key, write key). See `.env.local.example` for the full list of variables.

3. Apply the database schema/migrations in `supabase/migrations` to your Supabase project.

4. Run the development server:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to see the result.

## Scripts

- `pnpm dev` – start the Next.js development server
- `pnpm export-data` – regenerate `public/data/games.json` and the compact `public/data/search.json` from Supabase
- `pnpm build` – export the static site into `out/` (runs `export-data` first)
- `pnpm start` – serve `out/` plus the Cloudflare Pages Functions locally with Wrangler
- `pnpm lint` – run ESLint
- `pnpm test` – run the test suite with Vitest

The `scripts/` directory also contains one-off maintenance scripts (e.g. `setup-algolia.ts`). The recurring forum ingest lives in the separate [MakeCodeGamesIngest](https://github.com/Kikketer/MakeCodeGamesIngest) server (`INGEST_URL`).

## Architecture

The production site is a static Next.js export hosted on Cloudflare Pages:

1. `scripts/export-static-data.ts` snapshots public game, topic, jam, and score data from Supabase into `public/data/games.json`, then derives a smaller browser-search snapshot at `public/data/search.json`.
2. `next build` with `output: "export"` prerenders the static shell and data-driven index pages into `out/` from the full snapshot.
3. Game search runs in the browser against Algolia using a search-only public key, then hydrates results from the compact search snapshot. If Algolia is unavailable it falls back to local title/topic search.
4. The small dynamic API surface lives in `functions/` as Cloudflare Pages Functions:
   - `POST /api/clicks` writes click events to Supabase using the Supabase secret key held by Cloudflare. A fixed-window edge limiter caps repeat clicks from one client IP, while a guarded Supabase RPC caps global click writes. Tripping the global limit temporarily disables click writes and records an alert; game playback is unaffected.
   - `POST /api/compile`, `/api/compile-js`, `/api/compile-native`, and `/api/repo-to-png` proxy uploads to the MakeCodeGamesIngest service without exposing its bearer token or Cloudflare Access credentials.
5. `.github/workflows/click-abuse-alerts.yml` checks for unnotified click-guard alerts every five minutes and emails them through the existing Gmail SMTP configuration.
6. MakeCodeGamesIngest sends a GitHub `repository_dispatch` event when an ingest completes. `.github/workflows/deploy-cloudflare-pages.yml` then rebuilds and redeploys the static snapshot.

Static assets on Cloudflare Pages are unlimited; only the small Pages Functions API uses Workers request quotas.

## Contributing

Issues and pull requests are welcome. Before opening a PR:

- Run `pnpm lint` and `pnpm test` and make sure both pass.
- Keep changes focused and include tests for new behavior where practical.

## Deploying

Deployments run from `.github/workflows/deploy-cloudflare-pages.yml` on pushes to `main`, manual dispatch, or the `games-ingested` repository dispatch sent by MakeCodeGamesIngest. The workflow creates the `makecodegames` Pages project if needed, uploads runtime secrets with Wrangler, builds `out/`, and runs `wrangler pages deploy`.

Required GitHub repository variables:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL used by the build snapshot and click function |
| `ALGOLIA_APP_ID` | Public Algolia application ID |
| `TURNSTILE_SITE_KEY` | Public Turnstile widget key |
| `INGEST_URL` | MakeCodeGamesIngest service URL |
| `CLOUDFLARE_CLIENT` | Cloudflare Access client ID for the ingest service |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |

Required GitHub repository secrets:

| Secret | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with Pages edit permission |
| `SUPABASE_SERVICE_ROLE_KEY` | Legacy `service_role` JWT or new `sb_secret_...` key for static export and click writes |
| `SUPABASE_ANON_KEY` | Legacy `anon` JWT or new `sb_publishable_...` key embedded at build time |
| `ALGOLIA_SEARCH_API_KEY` | Algolia **search-only** key embedded at build time |
| `INGEST_SECRET` | Bearer token forwarded to the ingest service |
| `CLOUDFLARE_SECRET` | Cloudflare Access client secret for the ingest service |
| `TURNSTILE_SECRET_KEY` | Turnstile verification secret used by Pages Functions |
| `SMTP_USERNAME` | Gmail/Google Workspace sender used by failure and click-abuse alert email |
| `SMTP_PASSWORD` | Gmail app password for `SMTP_USERNAME` |

`NOTIFY_EMAIL` is an optional repository variable for the alert recipient; it defaults to `SMTP_USERNAME`.

The existing schema workflow also needs its Supabase migration secrets and `SUPABASE_PROJECT_ID` variable (see `.github/workflows/apply-schema.yml`). The click-abuse email workflow reuses `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and optional `NOTIFY_EMAIL`.

Click-guard defaults are 20 clicks per client IP and 200 total clicks per 10 minutes, with click writes disabled for 6 hours after the global limit trips. They can be tuned with same-named GitHub repository variables or directly on the Cloudflare Pages project: `CLICK_IP_LIMIT`, `CLICK_GLOBAL_LIMIT`, `CLICK_WINDOW_SECONDS`, and `CLICK_SHUTDOWN_SECONDS`. No tuning is required for the protection to work.

### Custom domain / DNS

To host the apex `makecode.games` on Cloudflare Pages, the `makecode.games` DNS zone must use Cloudflare nameservers; then add both `makecode.games` and `www.makecode.games` as custom domains on the Pages project. If the apex stays on Porkbun nameservers, only a subdomain such as `www.makecode.games` can be delegated cleanly.

## License

[MIT](LICENSE)
