// Página de inicio: listado de películas, navegación y botón de instalación.
// Usa las funciones compartidas de common.js

const moviesView = document.getElementById('movies-view');
const moviesTitle = document.getElementById('movies-title');
const moviesGrid = document.getElementById('movies-grid');
let currentCategory = null;

// ===== LISTADO =====
function printSkeletons(amount = 10) {
    moviesGrid.innerHTML = '';
    for (let i = 0; i < amount; i++) {
        moviesGrid.appendChild(generateSkeletonCard());
    }
}

function printEmptyState(message) {
    moviesGrid.innerHTML = '';
    const emptyState = createElement('div', 'col-span-full rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center');
    emptyState.appendChild(createElement('p', 'text-lg text-white/60', message));
    moviesGrid.appendChild(emptyState);
}

async function printCards(type) {
    if (type !== 'favorites') printSkeletons();

    const movies = type === 'favorites' ? getFavorites() : await fetchMovies(type)

    // Si mientras cargaba el usuario cambió de sección, no pisamos la vista nueva
    if (type !== currentCategory) return;

    if (!movies) {
        printEmptyState('No pudimos cargar las películas. Revisá tu conexión e intentá de nuevo.');
        return;
    }

    if (type === 'favorites' && movies.length === 0) {
        printEmptyState('Todavía no agregaste películas a favoritos. Tocá el corazón en cualquier película para guardarla.');
        return;
    }

    moviesGrid.innerHTML = '';
    movies.forEach((movie) => {
        moviesGrid.appendChild(generateCard(movie));
    });
}

// Si se quita un favorito estando en la lista de favoritos, la redibuja
window.addEventListener('favorites-change', () => {
    if (currentCategory === 'favorites') printCards('favorites');
});

// Al volver la conexión, reintenta la categoría que se estaba viendo
window.addEventListener('online', () => {
    if (currentCategory && currentCategory !== 'favorites') printCards(currentCategory);
});


// ===== NAVEGACIÓN PRINCIPAL =====
const navbar = document.getElementById('navbar');
const welcomeSection = document.getElementById('welcome-section');
const aboutSection = document.getElementById('about-section')
const VIEWS = ['home', 'about', ...CATEGORIES.map((category) => category.id)];

const NAVBAR_BUTTON_CLASS = 'shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white';
const NAVBAR_BUTTON_ACTIVE_CLASS = 'shrink-0 cursor-pointer rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-brand-500/30';

// Marca como activo el link de la navbar principal y de la secundaria que coincida con la vista
function highlightActiveLinks(viewId) {
    navbar.querySelectorAll('button').forEach((button) => {
        const isActive = button.id === viewId;
        button.className = isActive ? NAVBAR_BUTTON_ACTIVE_CLASS : NAVBAR_BUTTON_CLASS;
        button.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    document.querySelectorAll('#secondary-nav button').forEach((button) => {
        const isActive = button.dataset.view === viewId;
        button.classList.toggle('text-brand-400', isActive);
        button.classList.toggle('text-white/50', !isActive);
        button.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
}

// Muestra la vista pedida: 'home', 'about' o una categoría de películas
function showView(viewId) {
    welcomeSection.classList.toggle('hidden', viewId !== 'home');
    aboutSection.classList.toggle('hidden', viewId !== 'about');
    moviesView.classList.toggle('hidden', viewId === 'home' || viewId === 'about');

    highlightActiveLinks(viewId);
    window.scrollTo({ top: 0 });

    // Guarda la vista en la URL, así al volver del detalle se abre la misma sección
    history.replaceState(null, '', viewId === 'home' ? 'index.html' : `index.html?view=${viewId}`);

    if (viewId === 'home' || viewId === 'about') {
        currentCategory = null;
        return;
    }

    currentCategory = viewId;
    moviesTitle.textContent = CATEGORIES.find((category) => category.id === viewId)?.name || '';
    printCards(viewId);
}

CATEGORIES.forEach((category) => {
    const navbarButton = createElement('button', NAVBAR_BUTTON_CLASS, category.name);
    navbarButton.type = 'button';
    navbarButton.id = category.id;
    navbarButton.addEventListener('click', () => showView(category.id));

    navbar.appendChild(navbarButton);
});

document.getElementById('brand-link').addEventListener('click', () => showView('home'));
document.getElementById('explore-button').addEventListener('click', () => showView('popular'));

// ===== NAVEGACIÓN SECUNDARIA =====
document.querySelectorAll('#secondary-nav button').forEach((button) => {
    button.addEventListener('click', () => showView(button.dataset.view));
});

// Abre la vista que venga en la URL (por ejemplo, index.html?view=favorites)
const initialView = new URLSearchParams(window.location.search).get('view');
if (VIEWS.includes(initialView)) {
    showView(initialView);
}


// ===== BOTÓN DE INSTALACIÓN =====
const installButton = document.getElementById('install-button');
let deferredInstallPrompt = null;

function isAppInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function hideInstallButton() {
    installButton.classList.add('hidden');
}

function showInstallButton() {
    if (isAppInstalled()) return;
    installButton.classList.remove('hidden');
}

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    showInstallButton();
});

installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') showToast('¡Instalando MovieBox!', 'success');

    deferredInstallPrompt = null;
    hideInstallButton();
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallButton();
    showToast('¡MovieBox se instaló correctamente!', 'success');
});

if (isAppInstalled()) {
    hideInstallButton();
}
