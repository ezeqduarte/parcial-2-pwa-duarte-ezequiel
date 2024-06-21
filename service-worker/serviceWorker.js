
self.addEventListener('install', (e) => {
    console.log("Instalando...");
})

self.addEventListener('activate', () => {
    console.log("Soy un service worker. Y estoy activado");
});
