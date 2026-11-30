const STORE = 'v1.2.0';

// Archivos propios necesarios para la carga inicial
const FILES_LIST = [
    './',
    'index.html',
    'index.css',
    'index.js',
    'tailwind.js',
    'manifest.json',
    'assets/logo.png',
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png',
    'assets/icons/icon-maskable-192.png',
    'assets/icons/icon-maskable-512.png',
]

// Recursos externos usados en la carga inicial (sin CORS, se guardan como respuesta opaca)
const EXTERNAL_FILES_LIST = [
    'https://static.sweet.tv/images/posters/movies/0/no_banner.jpg',
    'https://www.svgrepo.com/show/499619/login.svg',
]

async function precacheFiles() {
    const cache = await caches.open(STORE);

    // Si falta algún archivo propio, falla la instalación (así no queda una app a medias)
    await cache.addAll(FILES_LIST);

    // Los externos no deben romper la instalación si no se pueden descargar
    await Promise.all(EXTERNAL_FILES_LIST.map(async (url) => {
        try {
            const response = await fetch(url, { mode: 'no-cors' });
            await cache.put(url, response);
        } catch (error) {
            console.log('No se pudo cachear el recurso externo => ', url);
        }
    }));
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
    const cachedResponse = caches.match(request).then(async (response) => {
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

