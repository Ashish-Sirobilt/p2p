let cacheData = "appV1";

this.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(cacheData).then((cache) => {
      return cache.addAll([
        "/", // root
        "/index.html", // main page
        "/manifest.json", // if you have it
        "/todo-icon.png", // make sure this exists in public/
      ]);
    })
  );
});

this.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((result) => {
      if (result) {
        return result; // return from cache
      }
      return fetch(event.request).catch(
        () => caches.match("/index.html") // fallback offline page
      );
    })
  );
});
