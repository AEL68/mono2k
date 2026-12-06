// SPDX-License-Identifier: GPL-3.0-only
"use strict";

const CACHE = "mono2k-editor-shell-v2";
const FILES = [
  "editor.html",
  "editor.webmanifest",
  "style.css?v=65",
  "site.js?v=4",
  "switch.js?v=2",
  "ui.js?v=1",
  "editor.js?v=70",
  "worklet.js?v=36",
  "m2k.wasm?v=130",
  "brand/mono2k-iso.svg",
  "brand/editor-icon.svg",
  "fonts/Orbitron.ttf",
  "fonts/InterTight-400.woff",
  "fonts/InterTight-600.woff",
];
const SHELL_URLS = new Set(FILES.map((file) => new URL(file, self.registration.scope).href));
const EDITOR_URL = new URL("editor.html", self.registration.scope).href;
const EDITOR_PATH = new URL(EDITOR_URL).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(Array.from(SHELL_URLS))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("mono2k-editor-shell-") && key !== CACHE)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && url.pathname === EDITOR_PATH) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(EDITOR_URL, response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match(EDITOR_URL)) || Response.error();
      }
    })());
    return;
  }

  if (SHELL_URLS.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
