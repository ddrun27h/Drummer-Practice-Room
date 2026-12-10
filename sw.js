// 鼓手練習室 service worker：頁面用網路優先（有新版立刻看到、斷網才用快取），圖示等靜態檔用快取優先；版號更新時清掉舊快取
const CACHE = "practice-room-v2";
const ASSETS = [
  "./",
  "index.html",
  "site.webmanifest",
  "favicon.ico",
  "favicon.svg",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-192.png",
  "icon-maskable-512.png",
  "assets/logo/hui.svg"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function isPageRequest(req) {
  return req.mode === "navigate" || req.url.endsWith("/index.html") || new URL(req.url).pathname.endsWith("/");
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (isPageRequest(e.request)) {
    e.respondWith(fetch(e.request).then(function (res) {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () { return caches.match("index.html"); }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () { return caches.match("index.html"); });
  }));
});
