# Setup brief: going live with Claude in Chrome

This gets the full app running on a `vercel.app` address: accounts, reminders, partner, and feedback storage. Your own domain, email sending (Resend) and Google sign-in come after, in "Later, with the domain" below.

There are three parts, in order:

1. **You:** make the secret keys (5 minutes, below). They stay on your computer.
2. **Claude in Chrome:** paste the brief in Part 2 into the extension's side panel. It clicks through GitHub, Vercel and Upstash and stops whenever it needs you.
3. **You:** check it works (Part 3).

Before you start, sign in to GitHub in Chrome and keep a private note open (a notes app, or a password manager) to hold the keys and values.

---

## Part 1. You: make the secret keys

Do this yourself, not through Claude in Chrome, so the keys never end up in a chat.

1. In Chrome, open any normal web page (for example `https://example.com`).
2. Open the console: **View › Developer › JavaScript Console** (Mac: Cmd+Option+J; Windows: Ctrl+Shift+J).
3. If Chrome warns about pasting, type `allow pasting` and press Enter.
4. Paste this and press Enter:

```js
(async()=>{const b64=a=>btoa(String.fromCharCode(...a));const hex=a=>[...a].map(x=>x.toString(16).padStart(2,"0")).join("");const r=n=>crypto.getRandomValues(new Uint8Array(n));const k=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign"]);const pub=new Uint8Array(await crypto.subtle.exportKey("raw",k.publicKey));const d=(await crypto.subtle.exportKey("jwk",k.privateKey)).d;const u=s=>s.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");console.log(["ACCOUNT_DATA_KEY="+b64(r(32)),"CRON_SECRET="+hex(r(32)),"NEXT_PUBLIC_VAPID_PUBLIC_KEY="+u(b64(pub)),"VAPID_PRIVATE_KEY="+d].join("\n"))})();
```

5. Copy the four lines it prints into your private note. Then close the console.

Rules for these keys:

- **Make them once.** New push keys turn off every user's reminders; a new `ACCOUNT_DATA_KEY` makes every saved backup unreadable.
- **Keep a copy** of `ACCOUNT_DATA_KEY` somewhere safe (a password manager). Losing it loses everyone's backups.
- Never paste them into a chat, an email, or the GitHub repo.

---

## Part 2. Claude in Chrome: paste this into the side panel

Copy everything inside the box.

```text
Help me set up hosting for my web app "urge-helper". Work in new tabs. I'm signed in to GitHub already.

Rules:
- Stop and hand control back to me for: any payment or card details, entering secret keys,
  creating or changing passwords, and any final "make private" or "delete" confirmation.
  Tell me exactly what to type or click, then wait.
- Never type or paste these yourself: ACCOUNT_DATA_KEY, CRON_SECRET, VAPID_PRIVATE_KEY,
  NEXT_PUBLIC_VAPID_PUBLIC_KEY, UPSTASH_REDIS_REST_TOKEN. I'll paste them when you tell me where.
- Choose free plans. Don't add a domain, DNS records, or Google sign-in yet.
- If something on a page doesn't match these steps, stop and describe what you see.

Step 1, GitHub: open https://github.com/simplyspotlesspowerwashing-ship-it/urge-helper/settings
Scroll to "Danger Zone" > "Change visibility". Stop there and let me confirm "Private" myself.

Step 2, Vercel: go to https://vercel.com/signup and choose "Continue with GitHub" (Hobby plan).
Then Add New > Project > import "urge-helper". If it isn't listed, use "Adjust GitHub App
Permissions" to give Vercel access to that one repository (it's private).
Framework preset: Next.js. Leave the build command as is. Don't deploy yet if it lets me
add environment variables first; otherwise deploy and we'll redeploy later.
After it's created: Settings > Git, and tell me which branch is the production branch.
It should be "claude/friendly-allen-yigwyw".
Tell me the project's address (it ends in .vercel.app).

Step 3, Upstash: go to https://console.upstash.com and sign up or sign in (free).
Create Database > Redis. Name: urge-helper. Region: US East (N. Virginia),
us-east-1, which is next to Vercel's default region. Free plan.
Open the database, find the "REST API" section, and tell me where the
UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are shown. Don't copy the token into chat.

Step 4, Vercel environment variables: in the urge-helper project go to
Settings > Environment Variables (Production). Add these, one at a time. For each one that's
a secret, stop and let me paste the value:
  UPSTASH_REDIS_REST_URL        = (I paste, from Upstash)
  UPSTASH_REDIS_REST_TOKEN      = (I paste, from Upstash)
  ACCOUNT_DATA_KEY              = (I paste)
  CRON_SECRET                   = (I paste)
  NEXT_PUBLIC_VAPID_PUBLIC_KEY  = (I paste)
  VAPID_PRIVATE_KEY             = (I paste)
  VAPID_SUBJECT                 = mailto:urgehelper@gmail.com
  FEEDBACK_TO                   = urgehelper@gmail.com
  APP_URL                       = https://<the project's .vercel.app address, no slash at the end>
Then Deployments > the latest one > "..." > Redeploy. Wait until it says Ready.

Step 5, the 5-minute timer (Upstash QStash): back at https://console.upstash.com open QStash >
Schedules > Create. Destination: https://<the .vercel.app address>/api/push/tick
Method: GET. Cron: */5 * * * *
Add a header: name "Authorization", value "Bearer " followed by my CRON_SECRET.
Stop and let me type the header value myself.

Step 6: open https://<the .vercel.app address>/ and check that the landing page loads.
Then open https://<the .vercel.app address>/feedback and check that it shows a form
(not "can't be sent from this preview"). Don't submit anything.

When done, give me: the .vercel.app address, the production branch, and anything that
didn't match these steps.
```

---

## Part 3. You: check it works

On your phone, open the `.vercel.app` address.

1. **The app:** go through setup and do the Introduction.
2. **Reminders:** Me › gear › **Set up notifications, step by step** › Allow › **Send a test**. On iPhone, add it to the Home Screen first (Share › Add to Home Screen) and open it from the icon.
3. **Feedback:** Me › Send feedback › send a test note. It's stored; the email copy to urgehelper@gmail.com starts once Resend is set up (below).
4. **Timer:** in Upstash › QStash › Logs, the schedule should show a call every 5 minutes with status 200. A 401 means the header's secret doesn't match `CRON_SECRET`.
5. **Errors:** Vercel › the project › Logs shows anything that failed.

What works on the `.vercel.app` address right away: the whole course, the Urge tool, reminders, feedback storage. What waits for the domain: partner emails and feedback emails (Resend), and Google sign-in.

---

## Later, with the domain

Do these together, when you're ready for DNS. Details are in `docs/DEPLOY.md` and `docs/GOOGLE_SIGNIN.md`.

1. **Domain:** Vercel › Settings › Domains › add your domain, then add the DNS records it shows at your domain provider. Then change `APP_URL` to `https://yourdomain.com` and the QStash destination to `https://yourdomain.com/api/push/tick`. Redeploy.
2. **Email (Resend):** add `mail.yourdomain.com`, add its DNS records, verify, create an API key. Set `RESEND_API_KEY` and `EMAIL_FROM` (a neutral sender such as `Helper <notes@mail.yourdomain.com>`). Redeploy. Partner and feedback emails start working.
3. **Google sign-in:** follow `docs/GOOGLE_SIGNIN.md` with the real domain. Privacy policy `https://yourdomain.com/privacy`, terms `https://yourdomain.com/terms`. Set `GOOGLE_CLIENT_ID`.
4. **The domain is permanent for the NFC tokens.** Coins carry `https://yourdomain.com/t?c=...`, so pick the domain you'll keep before any chips are programmed.
5. **Before selling anything** (tokens or the app): move Vercel to the Pro plan. The free plan is for non-commercial use.

## Reading feedback without email

Until Resend is set up, notes are stored but not emailed. To read them, open your app's own address in Chrome (it must be your app's page, or Chrome blocks the request), open the console, and paste this with your `CRON_SECRET` in place:

```js
fetch("/api/feedback?n=100",{headers:{Authorization:"Bearer <CRON_SECRET>"}}).then(r=>r.json()).then(j=>console.table(j.feedback))
```

You do the typing here, not Claude in Chrome: it contains your secret.
