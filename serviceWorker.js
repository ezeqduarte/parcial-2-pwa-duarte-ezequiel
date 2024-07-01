const STORE = 'v1.0.0';

const FILES_LIST = [
    '/',
    'index.html',
    'index.css',
    'index.js',
    './screens/movie_detail.css',
    './screens/movie_detail.html',
    './scripts/movie_detail.js',
    'tailwind.js',
]

self.addEventListener('install', (e) => {
    console.log("Instalando...");
    e.waitUntil(
        caches.has(STORE).then(estaInstalado => {
            if(!estaInstalado) {
                return caches.open(STORE).then((cache) => {
                    FILES_LIST.forEach(async (archive) => await cache.add(archive))
                })        
            }
        })
    );
})

self.addEventListener('activate', () => {
    console.log("Soy un service worker. Y estoy activado");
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

