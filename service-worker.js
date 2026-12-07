const CACHE = "surtido-v2";

const archivos = [
    "./",
    "./index.html",
    "./pedido.html",
    "./style.css",
    "./app.js"
];

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE)
        .then(cache => {

            return cache.addAll(
                archivos
            );

        })

    );

});

self.addEventListener("fetch", event => {

    event.respondWith(

        caches.match(
            event.request
        )

        .then(response => {

            return response ||
            fetch(event.request);

        })

    );

});