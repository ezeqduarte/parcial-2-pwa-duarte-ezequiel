const STORE = 'v1.0.0';
const FILES_LIST = [
    '../index.css',
    '../index.js',
    '../tailwind.js',
    '/'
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
