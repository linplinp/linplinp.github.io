/* ============================================================
   INTERVAL 運動計時器 — Service Worker (MVP)
   最簡離線快取：首次造訪後快取核心檔案，離線也可開啟。
   ============================================================ */

const CACHE_NAME = "interval-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./image/icon-512.png",
  "./image/icon-1024.png",
  "./image/gear-svgrepo-com.svg"
];

// 安裝：快取核心資源
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch((err) => {
        console.warn("SW: 快取部分資源失敗", err);
      });
    })
  );
  self.skipWaiting();
});

// 啟動：舊快取清理
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

// 攔截請求：優先快取，沒有再抓網路
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
