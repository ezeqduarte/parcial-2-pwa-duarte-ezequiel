const STORE = 'v2.5.0';

// Archivos necesarios para la carga inicial
const FILES_LIST = [
    './',
    'index.html',
    'detail.html',
    'login.html',
    'index.css',
    'common.js',
    'index.js',
    'detail.js',
    'login.js',
    'auth.js',
    'firebase-config.js',
    'reviews.js',
    // SDK de Firebase (Auth): se guarda para que la app y la sesión funcionen sin conexión
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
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

// Datos que cambian seguido: primero la red, y la caché solo si no hay conexión
const NETWORK_FIRST_HOSTS = ['api.themoviedb.org', 'firestore.googleapis.com'];

// Inicio de sesión (Firebase Auth / Google): siempre directo a la red, nunca se cachea
const NETWORK_ONLY_HOSTS = [
    'identitytoolkit.googleapis.com',
    'securetoken.googleapis.com',
    'apis.google.com',
    'accounts.google.com',
    'moviebox-pwa.firebaseapp.com',
];

async function saveInCache(request, response) {
    // Solo guardamos respuestas correctas (o imágenes externas opacas)
    if (!response.ok && response.type !== 'opaque') return;
    try {
        const cache = await caches.open(STORE);
        await cache.put(request, response);
    } catch (error) {
        console.log('fallo el put al cache', error);
    }
}

// Caché dinámica "red primero": datos de las APIs (películas y reseñas)
async function networkFirst(request) {
    try {
        const response = await fetch(request);
        saveInCache(request, response.clone());
        return response;
    } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;
        throw error;
    }
}

// Caché dinámica "caché primero": archivos de la app e imágenes
async function cacheFirst(request) {
    // Para las páginas (detail.html?id=123, index.html?view=favorites) se ignora el ?query:
    // así sirve el HTML precacheado aunque esa URL exacta nunca se haya visitado
    const matchOptions = request.mode === 'navigate' ? { ignoreSearch: true } : {};

    const cachedResponse = await caches.match(request, matchOptions);
    if (cachedResponse) return cachedResponse;

    const response = await fetch(request);
    saveInCache(request, response.clone());
    return response;
}

self.addEventListener('fetch', (e) => {
    const { request } = e;

    // Los POST (publicar reseñas) van siempre directo a la red: no se cachean
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (!url.protocol.startsWith('http')) return;
    if (NETWORK_ONLY_HOSTS.includes(url.hostname)) return;

    if (NETWORK_FIRST_HOSTS.includes(url.hostname)) {
        e.respondWith(networkFirst(request));
    } else {
        e.respondWith(cacheFirst(request));
    }
})

