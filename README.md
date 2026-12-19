# Urge Helper

A private, installable web app (PWA) that helps adults quit or cut back on porn. It combines a six-module course, an urge tool that works in under two seconds and offline, daily check-ins, a slip protocol, and progress charts. The product spec is [`docs/SPEC.md`](docs/SPEC.md) and is the source of truth.

All personal data stays on the device (IndexedDB, via Dexie). The only server code is an optional reminder service, which stores a push subscription and reminder times, never content.

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4
- Dexie 4 for local storage; a hand-built service worker (`scripts/sw.template.js`) for offline use
- Vitest (unit tests) and Playwright (end-to-end tests)

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. The app works fully without any environment variables; reminders and analytics stay off until configured.

Production build:

```bash
npm run build && npm start
```

`npm run build` regenerates `content/course.generated.json` from `docs/SPEC.md` (`scripts/extract-content.mjs`) and builds the service worker (`scripts/build-sw.mjs`) before `next build`. Edit course text in the spec, not in the generated files.

## Checks

```bash
npm run typecheck && npm run lint && npm test
```

```bash
npm run build && npm run test:e2e
```

- `npm test`: unit tests (scheduling, check-ins, slips, scores, light, partner notes, backup, push service).
- `npm run test:e2e`: browser flows on a Pixel 7 profile against `next start` on port 3100. Covers onboarding, urge tool (win, escalation, leaving), slip, check-ins, first session, delete everything, PIN lock (wrong PIN, urge tool and help still open), and offline use. Needs a production build first.

## Going live

Step-by-step setup for the server, reminders and partner emails: `docs/DEPLOY.md`. A shorter brief to run with the Claude in Chrome extension, including making the keys in your own browser: `docs/SETUP_BRIEF.md`.

## Environment variables

All optional. Copy into `.env.local` or your host's settings.

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Reminder push: public key (browser) |
| `VAPID_PRIVATE_KEY` | Reminder push: private key (server only) |
| `VAPID_SUBJECT` | Reminder push: `mailto:` or `https:` contact for push services |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Stores push subscriptions and accounts (backups). Without them an in-memory store is used, which is only fit for local testing: accounts vanish on restart |
| `GOOGLE_CLIENT_ID` | Google sign-in: the OAuth web client ID (public). Read at run time, so adding it needs a restart, not a rebuild. Without it the Account page says sign-in isn't switched on yet |
| `ACCOUNT_DATA_KEY` | Encrypts backups at rest: 32 random bytes, base64 (`openssl rand -base64 32`). Required whenever the Upstash store is set; keep it safe, since losing it makes every stored backup unreadable |
| `CRON_SECRET` | Bearer token the scheduler must send to `/api/push/tick`; also unlocks reading feedback at `/api/feedback` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Accountability partner emails (Resend). Without them emails are kept in memory and not sent |
| `FEEDBACK_TO` | Optional. Beta feedback notes are also emailed here (needs Resend). Notes are always stored and can be read with `GET /api/feedback` and `Authorization: Bearer $CRON_SECRET` |
| `APP_URL` | The site's address, for links in partner emails |
| `PUSH_TICK_WINDOW_MS` | How far ahead each tick sends reminders (default 300000, 5 minutes). Match it to the cron interval |
| `NEXT_PUBLIC_UMAMI_ID` | Umami website ID: cookieless visit counts, plus the opt-in usage counts (src/lib/analytics.ts). Off when unset. On GitHub Pages, set the repository variable `UMAMI_WEBSITE_ID` |

Generate VAPID keys:

```bash
node scripts/vapid.mjs
```

## Reminders

1. The app sends `/api/push/subscribe` the push subscription, the time zone, and the next reminder times (at most 20, within six days). Subscription endpoints must belong to a known push service.
2. A scheduler calls `GET /api/push/tick` with `Authorization: Bearer $CRON_SECRET` every 5 minutes.
3. Each tick sends an empty push to every subscription with a reminder due in the window. The service worker then builds the notification text from local data, so no wording ever leaves the device. Expired subscriptions are removed.

The same tick also sends accountability partner notes (`src/server/partner.ts`). Vercel Hobby only runs crons once a day, so use an external scheduler (Upstash QStash or cron-job.org) for the 5-minute tick. See `docs/DEPLOY.md`.

## Accounts

Optional, sign in with Google (see "Accounts" in `docs/SPEC.md`; setup steps in `docs/GOOGLE_SIGNIN.md`). Routes: `src/app/api/account/[op]/route.ts`; server logic `src/server/accounts.ts`; client sync `src/lib/account.ts`; button `src/components/google-button.tsx`. Production needs `GOOGLE_CLIENT_ID`, `ACCOUNT_DATA_KEY` and the Upstash variables above.

## Other scripts

- `node scripts/make-icons.mjs`: renders the app icons in `public/icons` with Playwright.
- `SCREENS=1 npx playwright test screens --trace off`: regenerates `public/screens/today.png` for the landing page (needs a build).
- `scripts/gen-voice.py`: voices video-lesson captions into `public/voice/watch/` and `content/program/voice.json`, with the Urge session's voice (Kokoro-82M, `am_michael`, run locally). Run it after changing any caption; setup steps are at the top of the file. A content test fails if a caption has no voice.

## Layout

- `src/app/(public)`: landing and age gate (`/start`), science page, partner summary view (`/p`), quick-hide calculator (`/n`)
- `src/app/(app)`: onboarding and the tabbed app (Today, Course, Tools, Progress, Me, and the pages they open)
- `src/app/(quiet)`: urge tool, slip protocol, help. No tab bar. The urge tool and help open without the PIN and without onboarding
- `src/components`: shared UI, skill runners, course exercises, charts
- `src/lib`: data model, scheduling, scoring, and other logic (unit tested)
- `src/server`: push service, accounts, accountability partner

## Preview on GitHub Pages

`.github/workflows/pages.yml` builds a static version and publishes it to `https://<owner>.github.io/urge-helper/` on each push. It has no server, so reminders are off; everything else works, including offline use and installing to the home screen.

One-time setup: repository Settings → Pages → Source: **GitHub Actions**.

Test the static build locally:

```bash
rm -rf src/app/api && STATIC_EXPORT=1 PAGES_BASE_PATH=/urge-helper npm run build && git checkout src/app/api
```

```bash
E2E_BASE=/urge-helper npx playwright test -c playwright.pages.config.ts --trace off
```

## Preview as a Claude artifact

```bash
npm run build:artifact
```

Builds a static copy into `artifact/` for the Claude artifact viewer. The viewer serves files under a path the build can't know and refuses names starting with `_`, so the script builds with a placeholder base path, has each page work out its real base path when it loads, makes HTML links relative, renames `_next/` to `nx/`, and drops the service worker, server routes and `.txt` navigation files (moving between pages is a full page load). Publish the folder's files as the artifact. Data stays in the viewer's browser; reminders and offline use are off there.
