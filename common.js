// Código compartido entre index.html y detail.html

const API_URL = 'https://api.themoviedb.org/3/movie';
const POSTER_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_URL = 'https://image.tmdb.org/t/p/w1280';
const TMDB_REQUEST_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YTliMGJlZjNjYzljZjA0MDBjNWQyMDI4MGM4MGYyNyIsInN1YiI6IjY2NzA4YjQ0MTJmNzk0ZjFiMDUzYTA2OSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.KRn1Y6Shyx-18MRsottK6m_P6z9BxXx0373OZtd1V50`
    }
};

const CATEGORIES = [
    { name: 'Populares', id: 'popular' },
    { name: 'Mejores rankeadas', id: 'top_rated' },
    { name: 'Estrenos', id: 'upcoming' },
    { name: 'Favoritos', id: 'favorites' },
];

// ===== HELPERS =====
// Crea un elemento con clases y texto en una sola línea
function createElement(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function getYear(date) {
    return date ? date.slice(0, 4) : '';
}

function formatMoney(amount) {
    return amount ? `US$ ${Number(amount).toLocaleString('es-AR')}` : 'Sin datos';
}

function formatDate(date) {
    return date ? new Date(`${date}T00:00:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Sin datos';
}

// ===== AVISOS (TOAST) =====
const toastContainer = document.getElementById('toast-container');

const TOAST_STYLES = {
    success: { classes: 'border-emerald-400/30 text-emerald-300', icon: '<path d="M20 6 9 17l-5-5" />' },
    error: { classes: 'border-coral-500/40 text-coral-400', icon: '<circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" />' },
    warning: { classes: 'border-amber-400/30 text-amber-300', icon: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18" />' },
    info: { classes: 'border-brand-400/30 text-brand-300', icon: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />' },
};

function removeToast(toast) {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
}

// Muestra un mensaje flotante. type: 'success' | 'error' | 'warning' | 'info'
function showToast(message, type = 'info', duration = 4000) {
    // Evita apilar el mismo mensaje varias veces
    const repeated = [...toastContainer.children].find((toast) => toast.dataset.message === message);
    if (repeated) return;

    const style = TOAST_STYLES[type] || TOAST_STYLES.info;

    const toast = document.createElement('div');
    toast.dataset.message = message;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.className = `pointer-events-auto flex w-full max-w-sm translate-y-2 items-center gap-3 rounded-2xl border bg-surface/95 px-4 py-3 opacity-0 shadow-2xl shadow-black/50 backdrop-blur-xl transition duration-300 ${style.classes}`;
    toast.innerHTML = `<svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${style.icon}</svg>`;

    const text = createElement('p', 'flex-1 text-sm font-medium text-white', message);

    const closeButton = createElement('button', 'shrink-0 rounded-full p-1 text-white/40 transition hover:bg-white/10 hover:text-white');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Cerrar mensaje');
    closeButton.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>';
    closeButton.addEventListener('click', () => removeToast(toast));

    toast.append(text, closeButton);
    toastContainer.appendChild(toast);

    // Animación de entrada
    requestAnimationFrame(() => toast.classList.remove('opacity-0', 'translate-y-2'));

    setTimeout(() => removeToast(toast), duration);
}

// ===== PETICIONES A LA API =====
// Hace el GET y avisa al usuario si falla (sin conexión, error del servidor, etc.).
// Si errorMessage es null, falla en silencio.
async function requestJSON(url, errorMessage) {
    try {
        const data = await fetch(url, TMDB_REQUEST_OPTIONS)
            .then((response) => {
                if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
                return response.json();
            });
        return data;
    } catch (error) {
        console.error(error);
        if (errorMessage) {
            const reason = navigator.onLine ? 'Intentá de nuevo en unos segundos.' : 'Estás sin conexión.';
            showToast(`${errorMessage} ${reason}`, 'error');
        }
        return null;
    }
}

function getCategoryURL(filter) {
    return `${API_URL}/${filter}`
}

function getMovieURL(movieId) {
    return `${API_URL}/${movieId}`
}

async function fetchMovies(category) {
    const data = await requestJSON(getCategoryURL(category), 'No pudimos cargar las películas.');
    return data ? data.results : null;
}

async function fetchMovieDetail(movieId) {
    return requestJSON(getMovieURL(movieId), 'No pudimos cargar el detalle de la película.');
}

async function fetchRecommendations(movieId) {
    const data = await requestJSON(`${getMovieURL(movieId)}/recommendations`, null);
    return data ? data.results : null;
}

// ===== FAVORITOS (localStorage) =====
const FAVORITES_KEY = 'moviebox-favorites';
const HEART_PATH = 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z';

function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function isFavorite(movieId) {
    return getFavorites().some((favorite) => favorite.id === movieId);
}

function toggleFavorite(movie) {
    const favorites = getFavorites();

    if (isFavorite(movie.id)) {
        saveFavorites(favorites.filter((favorite) => favorite.id !== movie.id));
        showToast(`"${movie.title}" se quitó de favoritos.`, 'info', 2500);
    } else {
        // Guardamos solo lo necesario para dibujar la card sin conexión
        const { id, title, poster_path, vote_average, vote_count, release_date } = movie;
        saveFavorites([...favorites, { id, title, poster_path, vote_average, vote_count, release_date }]);
        showToast(`"${movie.title}" se agregó a favoritos.`, 'success', 2500);
    }

    updateFavoriteButtons(movie.id);

    // Avisa a la página por si necesita redibujar algo (por ejemplo, la lista de favoritos)
    window.dispatchEvent(new CustomEvent('favorites-change'));
}

function setFavoriteButtonState(button, movieId) {
    const favorite = isFavorite(movieId);
    const label = favorite ? 'Quitar de favoritos' : 'Agregar a favoritos';

    button.innerHTML = `<svg class="h-5 w-5" viewBox="0 0 24 24" fill="${favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${HEART_PATH}" /></svg>`;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', favorite);
    button.classList.toggle('text-coral-500', favorite);
    button.classList.toggle('text-white', !favorite);
}

function updateFavoriteButtons(movieId) {
    document.querySelectorAll(`[data-favorite-id="${movieId}"]`).forEach((button) => {
        setFavoriteButtonState(button, movieId);
    });
}

function generateFavoriteButton(movie, extraClasses = []) {
    const button = createElement('button', 'flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur transition hover:scale-110 hover:bg-black/70');
    button.type = 'button';
    button.dataset.favoriteId = movie.id;
    button.classList.add(...extraClasses);
    setFavoriteButtonState(button, movie.id);

    button.addEventListener('click', (event) => {
        // Evita que el click abra el detalle de la card
        event.stopPropagation();
        toggleFavorite(movie);
    });

    return button;
}

// ===== TARJETAS =====
function generateRatingBadge(voteAverage, extraClasses = '') {
    const badge = createElement('span', `inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur ${extraClasses}`);
    badge.innerHTML = '<svg class="h-3.5 w-3.5 text-amber-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" /></svg>';
    badge.append(Number(voteAverage).toFixed(1));
    return badge;
}

function generatePoster(posterPath, title, className) {
    if (!posterPath) {
        return createElement('div', `${className} flex items-center justify-center bg-surface-light p-4 text-center text-sm text-white/40`, title);
    }

    const image = createElement('img', className);
    image.src = `${POSTER_URL}${posterPath}`;
    image.alt = `Póster de ${title}`;
    image.loading = 'lazy';
    return image;
}

function getDetailURL(movieId) {
    return `detail.html?id=${movieId}`;
}

function generateCard(movie) {
    const movieCard = createElement('article', 'group cursor-pointer');
    movieCard.tabIndex = 0;
    movieCard.setAttribute('aria-label', `Ver detalle de ${movie.title}`);

    const posterWrapper = createElement('div', 'relative aspect-[2/3] overflow-hidden rounded-2xl bg-surface ring-1 ring-white/5 transition duration-300 group-hover:ring-brand-400/50 group-hover:shadow-xl group-hover:shadow-brand-500/20');
    posterWrapper.appendChild(generatePoster(movie.poster_path, movie.title, 'h-full w-full object-cover transition duration-500 group-hover:scale-105'));
    posterWrapper.appendChild(createElement('div', 'pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent'));

    if (movie.vote_average) {
        posterWrapper.appendChild(generateRatingBadge(movie.vote_average, 'absolute left-2 top-2'));
    }
    posterWrapper.appendChild(generateFavoriteButton(movie, ['absolute', 'right-2', 'top-2']));

    const title = createElement('h3', 'mt-3 truncate text-sm font-semibold text-white', movie.title);
    const year = createElement('p', 'mt-0.5 text-xs text-white/50', getYear(movie.release_date));

    movieCard.append(posterWrapper, title, year);

    // El detalle se abre en una subpágina
    const openDetail = () => { window.location.href = getDetailURL(movie.id); };
    movieCard.addEventListener('click', openDetail);
    movieCard.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') openDetail();
    });

    return movieCard;
}

function generateSkeletonCard() {
    const skeleton = createElement('div');
    skeleton.append(
        createElement('div', 'skeleton aspect-[2/3] rounded-2xl'),
        createElement('div', 'skeleton mt-3 h-4 w-3/4 rounded'),
        createElement('div', 'skeleton mt-2 h-3 w-1/4 rounded'),
    );
    return skeleton;
}

// ===== ESTADO DE LA CONEXIÓN (online / offline) =====
const offlineIndicator = document.getElementById('offline-indicator');

function updateConnectionStatus() {
    offlineIndicator.classList.toggle('hidden', navigator.onLine);
}

window.addEventListener('offline', () => {
    updateConnectionStatus();
    showToast('Te quedaste sin conexión. Podés seguir viendo tus favoritos y lo que ya cargaste.', 'warning', 6000);
});

window.addEventListener('online', () => {
    updateConnectionStatus();
    showToast('¡Volviste a estar en línea!', 'success');
});

updateConnectionStatus();
if (!navigator.onLine) {
    showToast('Estás sin conexión. Algunas secciones pueden no estar disponibles.', 'warning', 6000);
}

// ===== SERVICE WORKER =====
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .catch((error) => console.error('No se pudo registrar el Service Worker:', error));
}
