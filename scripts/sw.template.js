/* Urge Helper service worker. Generated from scripts/sw.template.js by scripts/build-sw.mjs. */
const VERSION = "__VERSION__";
const CACHE = `uh-${VERSION}`;
// BASE is the path the site is served under ("" normally, "/urge-helper" on the Pages preview).
const BASE = "__BASE__";
const ROUTES = __ROUTES__.map((r) => BASE + r);
const ASSETS = ["/manifest.webmanifest", "/manifest-discreet.webmanifest", "/flags.json", "/screens/today.png", "/icons/leaf-192.png", "/icons/wave-192.png", "/icons/badge-72.png"].map((a) => BASE + a);

const STATIC_RE = new RegExp(BASE.replace(/[/]/g, "\\/") + "\\/_next\\/static\\/[^\"'\\s)]+", "g");

async function precache() {
  const cache = await caches.open(CACHE);
  const seen = new Set();
  const put = async (url) => {
    if (seen.has(url)) return null;
    seen.add(url);
    try {
      const res = await fetch(url, { cache: "reload", credentials: "same-origin" });
      if (res.ok) {
        await cache.put(url, res.clone());
        return res;
      }
    } catch (e) {
      /* skip on failure; runtime caching fills gaps */
    }
    return null;
  };
  await Promise.all(ASSETS.map(put));
  for (const route of ROUTES) {
    const res = await put(route);
    if (!res) continue;
    const html = await res.text();
    const assets = [...new Set(html.match(STATIC_RE) || [])].map((u) => u.replace(/\\u0026/g, "&").replace(/&amp;/g, "&"));
    await Promise.all(assets.map(put));
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith("uh-") && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(BASE + "/api/")) return;

  if (url.pathname.startsWith(BASE + "/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  const isRsc = req.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
  if (isRsc) {
    // Client navigation data. Offline, fail fast so the router falls back to a full page load from cache.
    event.respondWith(fetch(req).catch(() => Response.error()));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const res = await Promise.race([fetch(req), timeout(4000)]);
          if (res.ok && res.type === "basic") cache.put(url.pathname, res.clone());
          return res;
        } catch (e) {
          return (
            (await cache.match(url.pathname)) ||
            (await cache.match(url.pathname.replace(/\/$/, ""))) ||
            (await cache.match(url.pathname + "/")) ||
            (url.pathname.startsWith(BASE + "/app/urge") ? (await cache.match(BASE + "/app/urge")) || (await cache.match(BASE + "/app/urge/")) : null) ||
            (await cache.match(BASE + "/app/today")) ||
            (await cache.match(BASE + "/app/today/")) ||
            new Response("<h1>Offline</h1><p>Open the app again when you have a connection.</p>", { headers: { "Content-Type": "text/html" } })
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
          return res;
        })
        .catch(() => hit);
      return hit || net;
    }),
  );
});

/* ---------- Reminders ----------
 * The push service sends an empty "wake" push at a reminder time. The text is written here,
 * from data on this device. Nothing about the user is ever in the push itself. */

function readReminders() {
  return readMeta("reminders");
}

function readMeta(key) {
  return new Promise((resolve) => {
    const open = indexedDB.open("helper");
    open.onerror = () => resolve(null);
    open.onsuccess = () => {
      const db = open.result;
      if (!db.objectStoreNames.contains("meta")) return resolve(null);
      const get = db.transaction("meta").objectStore("meta").get(key);
      get.onsuccess = () => resolve(get.result ? get.result.value : null);
      get.onerror = () => resolve(null);
    };
  });
}

const TEXT = __TEXT__;

self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      const data = await readReminders();
      const now = Date.now();
      let pick = null;
      if (data && Array.isArray(data.list)) {
        for (const r of data.list) {
          if (Math.abs(r.at - now) <= 20 * 60 * 1000 && (!pick || Math.abs(r.at - now) < Math.abs(pick.at - now))) pick = r;
        }
      }
      // A test the user just asked for from the setup page.
      const testAt = await readMeta("pushTestAt");
      if (typeof testAt === "number" && now - testAt < 3 * 60 * 1000) {
        await self.registration.showNotification((data && data.appName) || "Helper", { body: "Test: reminders work on this device.", tag: "test", icon: BASE + "/icons/leaf-192.png", badge: BASE + "/icons/badge-72.png", data: { url: BASE + "/app/notifications?test=ok" } });
        return;
      }
      const kind = pick ? pick.kind : "fallback";
      let body = kind === "milestone" ? `${pick.value} days. That's real progress.` : TEXT[kind] || TEXT.fallback;
      if (kind === "session" && data && data.sessionMinutes) body = `Today's ${data.sessionMinutes}-minute session is ready.`;
      if (data && data.wording === "personal" && data.valueWord && kind !== "milestone") body = `${body} For ${data.valueWord.toLowerCase()}.`;
      const url = BASE + ((data && data.urls && data.urls[kind]) || "/app/today");
      const title = data && data.appName ? data.appName : "Helper";
      await self.registration.showNotification(title, {
        body,
        tag: kind,
        icon: BASE + "/icons/leaf-192.png",
        badge: BASE + "/icons/badge-72.png",
        data: { url },
        // The risk-time check-in answers in one tap where the phone supports buttons (Android, desktop).
        ...(kind === "risky" ? { actions: [{ action: "clear", title: "All good" }, { action: "pull", title: "Feeling a pull" }] } : {}),
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let url = (event.notification.data && event.notification.data.url) || BASE + "/app/today";
  if (event.action === "clear") url = BASE + "/app/pulse?a=clear";
  if (event.action === "pull") url = BASE + "/app/urge";
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of all) {
        if ("focus" in c) {
          await c.navigate(url).catch(() => undefined);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })(),
  );
});
