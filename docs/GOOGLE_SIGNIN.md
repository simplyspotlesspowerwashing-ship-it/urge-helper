# Switching on Google sign-in

About 10 minutes. You need the site's final domain (for example `https://example.com`).

## 1. Create the OAuth client

1. Open https://console.cloud.google.com/ and create a project (any name).
2. Go to **APIs & Services › OAuth consent screen** (shown as **Google Auth Platform › Branding** in newer consoles):
   - User type: **External**.
   - App name, support email, and your domain as an authorized domain.
   - Privacy policy: `https://yourapp.com/privacy`. Terms: `https://yourapp.com/terms`. Home page: `https://yourapp.com`.
   - Scopes: only the defaults (`openid`, `email`, `profile`). Nothing sensitive, so Google's verification review isn't needed for these.
   - Publish the app ("In production"), or only test users can sign in.
3. Go to **Credentials › Create credentials › OAuth client ID**:
   - Application type: **Web application**.
   - Authorized JavaScript origins: your domain, e.g. `https://example.com` (add `http://localhost:3000` too if you test locally).
   - No redirect URIs are needed: the button uses a popup.
4. Copy the **Client ID** (ends in `.apps.googleusercontent.com`). It isn't a secret.

## 2. Set the server variables

On the host (for example Vercel › Project › Settings › Environment Variables):

| Variable | Value |
|---|---|
| `GOOGLE_CLIENT_ID` | the client ID from step 1 |
| `ACCOUNT_DATA_KEY` | output of `openssl rand -base64 32`. Store a copy somewhere safe: if it's lost, every saved backup becomes unreadable |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | from an Upstash Redis database (free tier is enough to start) |

Redeploy or restart. No rebuild is needed for the client ID: the browser asks the server for it.

## 3. Check it

1. Open `/app/account` on the live site: the "Continue with Google" button should show.
2. Sign in, then open `/app/account` in a private window on another device and sign in again: your plan should come over.
3. If the button says sign-in isn't switched on, `GOOGLE_CLIENT_ID` isn't reaching the server. If Google shows "origin not allowed", the domain in step 1.3 doesn't match the address in the browser exactly (`www` vs no `www`, `http` vs `https`).
