# Going live: server, reminders and partner emails

The preview on claude.ai and GitHub Pages is a static copy: no server, so no scheduled reminders, no partner emails and no accounts. Everything else works there. This guide sets up the full app. Plan on about an hour the first time, most of it waiting for DNS.

You need: the GitHub repository, a domain you control (for example `yourapp.com`), and accounts at Vercel, Upstash and Resend. Each has a free tier that covers early use; check current limits and terms on their sites. Vercel's free Hobby plan is for non-commercial use, so once the paywall is on, the site needs Vercel Pro.

## What runs where

| Piece | Service | What it stores |
|---|---|---|
| The app and its API routes | Vercel (Next.js) | Nothing on its own |
| Push subscriptions, partner links, account backups | Upstash Redis | Push address + reminder times + time zone; partner name, email, goal wording, day-level facts; encrypted backups |
| Partner emails | Resend | Sends only; keeps delivery logs |
| The 5-minute tick | Any scheduler (see step 6) | Nothing |

Nothing the user writes is ever on the server, except inside an account backup if they sign in (encrypted at rest).

## 1. Deploy the app on Vercel

1. vercel.com → **Add New › Project** → import the GitHub repository. Framework: Next.js. Leave the build command as is (`npm run build`).
2. **Settings › Domains**: add your domain and follow the DNS instructions.
3. Every variable below goes in **Settings › Environment Variables** (Production). Redeploy after adding them (**Deployments › ⋯ › Redeploy**). Variables starting with `NEXT_PUBLIC_` are built into the page, so they need a redeploy, not just a restart.

## 2. Storage: Upstash Redis

1. console.upstash.com → **Create Database** → Redis, region close to your Vercel region.
2. On the database page, under **REST API**, copy the two values:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Generate the backup encryption key and add it too. Keep a copy somewhere safe: losing it makes stored backups unreadable.
   ```bash
   openssl rand -base64 32
   ```
   → `ACCOUNT_DATA_KEY`

## 3. Push keys (VAPID)

Push services (Apple, Google, Mozilla) only accept pushes signed with a key pair you own.

```bash
node scripts/vapid.mjs
```

Copy the three printed lines into Vercel: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` (change it to a real `mailto:` address you read). Generate them once: new keys invalidate every existing subscription, and users would have to turn notifications on again.

## 4. Email: Resend

1. resend.com → **Domains › Add Domain**. Use a subdomain such as `mail.yourapp.com` so the app's email reputation is separate from your own mail.
2. Add the DNS records Resend shows (SPF and DKIM; DMARC recommended) at your DNS provider, then **Verify**. This can take from minutes to a few hours.
3. **API Keys › Create** with "Sending access" only → `RESEND_API_KEY`.
4. `EMAIL_FROM`: a neutral sender on the verified domain, for example `Helper <notes@mail.yourapp.com>`. Partners see this name, so keep it neutral; it should not say what the app is for.
5. `APP_URL`: the site's address, for example `https://yourapp.com`. Links in emails point here.

Without `RESEND_API_KEY` the server keeps emails in memory and sends nothing, which is only for testing.

## 5. The scheduler secret

```bash
openssl rand -hex 32
```

→ `CRON_SECRET`. The scheduler sends it as `Authorization: Bearer <secret>`; without it the tick refuses to run.

## 6. Run the tick every 5 minutes

One endpoint does both jobs: `GET https://yourapp.com/api/push/tick` sends due reminders (a silent "wake" push; the phone writes the text from its own data) and partner notes (silence notes at noon in the user's time zone, the Sunday summary, and ending notes). Sending is idempotent, so an extra or late tick does no harm.

Vercel Hobby runs cron jobs at most once a day, so use one of these:

- **Upstash QStash** (same account as step 2): **Schedules › Create**, destination `https://yourapp.com/api/push/tick`, method GET, cron `*/5 * * * *`, header `Authorization: Bearer <CRON_SECRET>`.
- **cron-job.org**: a job every 5 minutes with that URL and header.
- **GitHub Actions**: `.github/workflows/tick.yml` is in the repository and does nothing until you set it up. In the repository: **Settings › Secrets and variables › Actions**: add the variable `TICK_URL` (the URL above) and the secret `CRON_SECRET`. GitHub may run scheduled workflows 10 or more minutes late, so reminders can arrive late; QStash or cron-job.org are more punctual.

Check it once by hand:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://yourapp.com/api/push/tick
```

A JSON reply with `due`, `sent` and `partners` means it works. `401` means the secret doesn't match; `503` means the VAPID keys are missing.

## 7. Google sign-in (optional)

See `docs/GOOGLE_SIGNIN.md`. Needs `GOOGLE_CLIENT_ID`.

## 8. Beta feedback

Notes from **Me › Send feedback** are stored in Upstash (step 2). To read them:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" "https://yourapp.com/api/feedback?n=100"
```

To also get each note by email, set `FEEDBACK_TO` to your address (needs Resend from step 4).

## 9. Check everything on a real phone

1. **iPhone** (iOS 16.4 or later): open the site in Safari → Share → Add to Home Screen → open it from the icon. Then Me → gear → **Set up notifications, step by step** → Allow → **Send a test**. It should arrive within seconds, also with the phone locked.
2. **Android**: the same page in Chrome. Installing is optional, but reminders are more reliable from the installed app.
3. **Partner**: My plan → Accountability partner. Invite yourself at a second email address. Check that the invite arrives (and not in spam), that the link opens a confirm page, and that the app shows "Active" after you confirm.
4. **Silence note**: with yourself as the partner, skip checking in for a whole day. The note should arrive around noon the next day.
5. **Feedback**: send a note from Me › Send feedback and read it back with the command in step 8.
6. The Vercel logs (**Deployments › Functions**) show any errors from the routes.

## All variables

| Variable | Needed for |
|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Reminders, partner, accounts |
| `ACCOUNT_DATA_KEY` | Accounts (required with Upstash) |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Reminders and the notification test |
| `RESEND_API_KEY`, `EMAIL_FROM` | Partner emails |
| `APP_URL` | Links in partner emails |
| `CRON_SECRET` | The tick, and reading feedback |
| `FEEDBACK_TO` | Optional: email each feedback note to this address |
| `GOOGLE_CLIENT_ID` | Google sign-in |
| `PUSH_TICK_WINDOW_MS` | Optional: match it to the scheduler interval if it isn't 5 minutes |
| `NEXT_PUBLIC_ANALYTICS_ENDPOINT`, `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Optional cookieless analytics |
