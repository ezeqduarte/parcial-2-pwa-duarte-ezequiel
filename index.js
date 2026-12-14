const API_URL = `https://api.themoviedb.org/3/movie`
const POSTER_URL = 'https://image.tmdb.org/t/p/w500'
const BACKDROP_URL = 'https://image.tmdb.org/t/p/w1280'
const options = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI5YTliMGJlZjNjYzljZjA0MDBjNWQyMDI4MGM4MGYyNyIsInN1YiI6IjY2NzA4YjQ0MTJmNzk0ZjFiMDUzYTA2OSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.KRn1Y6Shyx-18MRsottK6m_P6z9BxXx0373OZtd1V50`
    }
};

async function fetchDataPopUp(url) {
    try {
        const data = await fetch(url, options)
            .then(response => response.json())
            .then(response => response)
            .catch(err => console.error(err));
        return data
    } catch (error) {
        return null
    }
}

async function fetchData(url) {
    try {
        const data = await fetch(url, options)
            .then(response => response.json())
            .then(response => response.results)
            .catch(err => console.error(err));
        return data
    } catch (error) {
        return null
    }
}

function generateURL(filter) {
    return `${API_URL}/${filter}`
}

function generateMovieURL(movieId) {
    return `${API_URL}/${movieId}`
}

// Helper para crear elementos con clases y texto en una sola línea
function createElement(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function getYear(date) {
    return date ? date.slice(0, 4) : '';
}

const moviesView = document.getElementById('movies-view');
const moviesTitle = document.getElementById('movies-title');
const moviesContainer = document.getElementById('movies-section');
let currentCategory = null;

//FAVORITES (localStorage)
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
    } else {
        // Guardamos solo lo necesario para dibujar la card sin conexión
        const { id, title, poster_path, vote_average, vote_count, release_date } = movie;
        saveFavorites([...favorites, { id, title, poster_path, vote_average, vote_count, release_date }]);
    }

    updateFavoriteButtons(movie.id);

    if (currentCategory === 'favorites') {
        printCards('favorites');
    }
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

//CARDS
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

    const openDetail = () => openMovieDetail(movie.id);
    movieCard.addEventListener('click', openDetail);
    movieCard.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') openDetail();
    });

    return movieCard;
}

function printSkeletons(amount = 10) {
    moviesContainer.innerHTML = '';
    for (let i = 0; i < amount; i++) {
        const skeleton = createElement('div');
        skeleton.append(
            createElement('div', 'skeleton aspect-[2/3] rounded-2xl'),
            createElement('div', 'skeleton mt-3 h-4 w-3/4 rounded'),
            createElement('div', 'skeleton mt-2 h-3 w-1/4 rounded'),
        );
        moviesContainer.appendChild(skeleton);
    }
}

function printEmptyState(message) {
    moviesContainer.innerHTML = '';
    const emptyState = createElement('div', 'col-span-full rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center');
    emptyState.appendChild(createElement('p', 'text-lg text-white/60', message));
    moviesContainer.appendChild(emptyState);
}

async function printCards(type) {
    if (type !== 'favorites') printSkeletons();

    const movies = type === 'favorites' ? getFavorites() : await fetchData(generateURL(type))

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

    moviesContainer.innerHTML = '';
    movies.forEach((movie) => {
        moviesContainer.appendChild(generateCard(movie))
    })
}


//NAVBAR
const navbar = document.getElementById('navbar');
const welcomeDiv = document.getElementById('welcome-div')
const aboutSection = document.getElementById('about-section')
const buttons = [{name:'Populares', id: 'popular'}, {name:'Mejores rankeadas',id: 'top_rated'}, {name: 'Estrenos', id: 'upcoming'}, {name: 'Favoritos', id: 'favorites'}]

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
    welcomeDiv.classList.toggle('hidden', viewId !== 'home');
    aboutSection.classList.toggle('hidden', viewId !== 'about');
    moviesView.classList.toggle('hidden', viewId === 'home' || viewId === 'about');

    highlightActiveLinks(viewId);
    window.scrollTo({ top: 0 });

    if (viewId === 'home' || viewId === 'about') {
        currentCategory = null;
        return;
    }

    currentCategory = viewId;
    moviesTitle.textContent = buttons.find((button) => button.id === viewId)?.name || '';
    printCards(viewId);
}

buttons.forEach((element) => {
    const navbarButton = createElement('button', NAVBAR_BUTTON_CLASS, element.name);
    navbarButton.type = 'button';
    navbarButton.id = element.id;
    navbarButton.addEventListener('click', () => showView(element.id));

    navbar.appendChild(navbarButton);
});

document.getElementById('brand-link').addEventListener('click', () => showView('home'));
document.getElementById('explore-button').addEventListener('click', () => showView('popular'));

//SECONDARY NAV
document.querySelectorAll('#secondary-nav button').forEach((button) => {
    button.addEventListener('click', () => showView(button.dataset.view));
});


//DETAILS (modal)
const movieModal = document.getElementById('movie-modal');
const movieModalContent = document.getElementById('movie-modal-content');
const movieModalClose = document.getElementById('movie-modal-close');

function formatMoney(amount) {
    return amount ? `US$ ${Number(amount).toLocaleString('es-AR')}` : 'Sin datos';
}

function formatDate(date) {
    return date ? new Date(`${date}T00:00:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Sin datos';
}

function openModal() {
    movieModal.classList.remove('hidden');
    movieModal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
    movieModalClose.focus();
}

function closeModal() {
    movieModal.classList.add('hidden');
    movieModal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
    movieModalContent.innerHTML = '';
}

movieModalClose.addEventListener('click', closeModal);
movieModal.addEventListener('click', (event) => {
    // Cierra solo si se hace click en el fondo oscuro, no dentro del panel
    if (event.target === movieModal) closeModal();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !movieModal.classList.contains('hidden')) closeModal();
});

async function openMovieDetail(movieId) {
    const movie = await fetchDataPopUp(generateMovieURL(movieId))
    if (!movie || !movie.id) return;
    generateCardDetail(movie)
}

function generateCardDetail(movie) {
    movieModalContent.innerHTML = '';

    // Imagen de fondo
    const backdrop = createElement('div', 'relative h-48 overflow-hidden rounded-t-3xl bg-surface-light sm:h-72');
    if (movie.backdrop_path) {
        const backdropImage = createElement('img', 'h-full w-full object-cover');
        backdropImage.src = `${BACKDROP_URL}${movie.backdrop_path}`;
        backdropImage.alt = '';
        backdrop.appendChild(backdropImage);
    }
    backdrop.appendChild(createElement('div', 'absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent'));

    // Póster + información
    const body = createElement('div', 'relative -mt-24 flex flex-col gap-6 px-6 pb-8 sm:flex-row sm:px-8');
    const poster = generatePoster(movie.poster_path, movie.title, 'w-36 shrink-0 self-center rounded-2xl shadow-2xl ring-1 ring-white/10 sm:w-48 sm:self-start');

    const information = createElement('div', 'flex-1 sm:pt-24');

    const title = createElement('h2', 'text-3xl font-bold tracking-tight sm:text-4xl', movie.title);
    title.id = 'movie-modal-title';
    information.appendChild(title);

    if (movie.original_title && movie.original_title !== movie.title) {
        information.appendChild(createElement('p', 'mt-1 text-sm text-white/40', movie.original_title));
    }

    if (movie.tagline) {
        information.appendChild(createElement('p', 'mt-2 italic text-brand-300', `“${movie.tagline}”`));
    }

    const actions = createElement('div', 'mt-4 flex items-center gap-3');
    if (movie.vote_average) actions.appendChild(generateRatingBadge(movie.vote_average, 'px-3 py-1.5 text-sm'));
    actions.appendChild(generateFavoriteButton(movie));
    information.appendChild(actions);

    const genres = createElement('div', 'mt-4 flex flex-wrap gap-2');
    movie.genres.forEach((genre) => {
        genres.appendChild(createElement('span', 'rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300', genre.name));
    });
    information.appendChild(genres);

    information.appendChild(createElement('p', 'mt-5 leading-relaxed text-white/70', movie.overview || 'Sin descripción disponible.'));

    const { release_date, budget, revenue, runtime, vote_count } = movie;

    const detailsInformation = [
        { title: 'Estreno', value: formatDate(release_date) },
        { title: 'Duración', value: runtime ? `${runtime} min` : 'Sin datos' },
        { title: 'Votos', value: Number(vote_count).toLocaleString('es-AR') },
        { title: 'Presupuesto', value: formatMoney(budget) },
        { title: 'Recaudación', value: formatMoney(revenue) },
    ]

    const stats = createElement('dl', 'mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3');
    detailsInformation.forEach((info) => {
        const stat = createElement('div', 'rounded-2xl bg-white/5 p-4');
        stat.append(
            createElement('dt', 'text-xs uppercase tracking-wide text-white/40', info.title),
            createElement('dd', 'mt-1 font-semibold text-white', info.value),
        );
        stats.appendChild(stat);
    })
    information.appendChild(stats);

    body.append(poster, information);
    movieModalContent.append(backdrop, body);

    openModal();
}

//INSTALL BUTTON
const installButton = document.getElementById('installButton');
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
    console.log('Resultado de la instalación => ', outcome);

    deferredInstallPrompt = null;
    hideInstallButton();
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallButton();
});

if (isAppInstalled()) {
    hideInstallButton();
}

//SW
if (navigator.serviceWorker) {
    navigator.serviceWorker.register('serviceWorker.js')
    .then(()=>{
        console.log('se registro el SW');
    })
    .catch((error)=> {
        console.log('falló el SW y error es => ', error);
    })
}
