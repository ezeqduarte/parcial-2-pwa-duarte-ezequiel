const STORE = 'v2.2.0';

// Archivos necesarios para la carga inicial
const FILES_LIST = [
    './',
    'index.html',
    'detail.html',
    'index.css',
    'common.js',
    'index.js',
    'detail.js',
    'tailwind.js',
    'tailwind.config.js',
    'manifest.json',
    'assets/logo.svg',
    'assets/logo.png',
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png',
    'assets/icons/icon-maskable-192.png',
    'assets/icons/icon-maskable-512.png',
]

async function precacheFiles() {
    const cache = await caches.open(STORE);

    // Si falta algún archivo, falla la instalación (así no queda una app a medias)
    await cache.addAll(FILES_LIST);
}

self.addEventListener('install', (e) => {
    console.log("Instalando...");
    e.waitUntil(precacheFiles().then(() => self.skipWaiting()));
})

self.addEventListener('activate', (e) => {
    console.log("Soy un service worker. Y estoy activado");
    // Borra las cachés de versiones anteriores
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== STORE).map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    console.log("cache dinamica")
    const { request } = e;

    // Para las páginas (detail.html?id=123, index.html?view=favorites) se ignora el ?query:
    // así sirve el HTML precacheado aunque esa URL exacta nunca se haya visitado
    const matchOptions = request.mode === 'navigate' ? { ignoreSearch: true } : {};

    const cachedResponse = caches.match(request, matchOptions).then(async (response) => {
        if(response) return response;
        
        const newResponse = await fetch(request);
        const cache = await caches.open(STORE);

        console.log(cache);
        try {
            await cache.put(request, newResponse.clone())
        } catch (error) {
            console.log('fallo el put al cache');            
        }

        return newResponse;
    })

    e.respondWith(cachedResponse);
})

