// Subpágina de detalle: lee el id de la URL (detail.html?id=123) y hace un nuevo fetch a la API.
// Usa las funciones compartidas de common.js

const movieDetail = document.getElementById('movie-detail');
const movieId = new URLSearchParams(window.location.search).get('id');
let isMovieLoaded = false;

// ===== NAVEGACIÓN (links al inicio con la categoría elegida) =====
const navbar = document.getElementById('navbar');

CATEGORIES.forEach((category) => {
    const link = createElement('a', 'shrink-0 rounded-full px-4 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white', category.name);
    link.href = `index.html?view=${category.id}`;
    navbar.appendChild(link);
});

// Vuelve a la página anterior si venimos de la app; si no, al inicio
function goBack() {
    const comesFromApp = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (comesFromApp && history.length > 1) {
        history.back();
    } else {
        window.location.href = 'index.html';
    }
}

function generateBackButton() {
    const button = createElement('button', 'inline-flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-black/70');
    button.type = 'button';
    button.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>';
    button.append('Volver');
    button.addEventListener('click', goBack);
    return button;
}

// ===== ESTADOS =====
function printLoading() {
    movieDetail.innerHTML = '';

    const hero = createElement('div', 'skeleton h-[45vh] min-h-72 w-full');
    const body = createElement('div', 'relative mx-auto -mt-32 flex max-w-7xl flex-col gap-8 px-4 sm:flex-row sm:px-6');
    const poster = createElement('div', 'skeleton aspect-[2/3] w-40 shrink-0 self-center rounded-2xl sm:w-64 sm:self-start');
    const text = createElement('div', 'flex-1 space-y-4 sm:pt-36');
    text.append(
        createElement('div', 'skeleton h-10 w-2/3 rounded-lg'),
        createElement('div', 'skeleton h-4 w-1/3 rounded'),
        createElement('div', 'skeleton h-24 w-full rounded-xl'),
    );
    body.append(poster, text);
    movieDetail.append(hero, body);
}

function printError(message) {
    movieDetail.innerHTML = '';

    const container = createElement('div', 'mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center');
    container.innerHTML = '<svg class="mb-6 h-14 w-14 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3" /><path d="M2 9h20M7 4v5M12 4v5M17 4v5" /></svg>';
    container.append(
        createElement('h1', 'text-2xl font-bold', 'No pudimos mostrar esta película'),
        createElement('p', 'mt-3 text-white/60', message),
    );

    const actions = createElement('div', 'mt-8 flex flex-wrap justify-center gap-3');

    const retryButton = createElement('button', 'rounded-full bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600', 'Reintentar');
    retryButton.type = 'button';
    retryButton.addEventListener('click', loadMovie);

    const homeLink = createElement('a', 'rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10', 'Ir al inicio');
    homeLink.href = 'index.html';

    actions.append(retryButton, homeLink);
    container.appendChild(actions);
    movieDetail.appendChild(container);
}

// ===== DETALLE =====
function printMovie(movie) {
    movieDetail.innerHTML = '';
    document.title = `${movie.title} · MovieBox`;

    // Imagen de fondo
    const hero = createElement('div', 'relative h-[45vh] min-h-72 w-full overflow-hidden bg-surface-light');
    if (movie.backdrop_path) {
        const backdropImage = createElement('img', 'h-full w-full object-cover');
        backdropImage.src = `${BACKDROP_URL}${movie.backdrop_path}`;
        backdropImage.alt = '';
        hero.appendChild(backdropImage);
    }
    hero.appendChild(createElement('div', 'absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent'));

    const backWrapper = createElement('div', 'absolute inset-x-0 top-0 mx-auto max-w-7xl px-4 pt-4 sm:px-6');
    backWrapper.appendChild(generateBackButton());
    hero.appendChild(backWrapper);

    // Póster + información
    const body = createElement('div', 'relative mx-auto -mt-32 flex max-w-7xl flex-col gap-8 px-4 sm:flex-row sm:px-6');
    const poster = generatePoster(movie.poster_path, movie.title, 'aspect-[2/3] w-40 shrink-0 self-center rounded-2xl object-cover shadow-2xl ring-1 ring-white/10 sm:w-64 sm:self-start');

    const information = createElement('div', 'flex-1 sm:pt-36');

    information.appendChild(createElement('h1', 'text-3xl font-extrabold tracking-tight sm:text-5xl', movie.title));

    if (movie.original_title && movie.original_title !== movie.title) {
        information.appendChild(createElement('p', 'mt-2 text-sm text-white/40', movie.original_title));
    }

    if (movie.tagline) {
        information.appendChild(createElement('p', 'mt-3 text-lg italic text-brand-300', `“${movie.tagline}”`));
    }

    const actions = createElement('div', 'mt-5 flex items-center gap-3');
    if (movie.vote_average) actions.appendChild(generateRatingBadge(movie.vote_average, 'px-3 py-1.5 text-sm'));
    actions.appendChild(generateFavoriteButton(movie));
    information.appendChild(actions);

    const genres = createElement('div', 'mt-5 flex flex-wrap gap-2');
    (movie.genres || []).forEach((genre) => {
        genres.appendChild(createElement('span', 'rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-300', genre.name));
    });
    information.appendChild(genres);

    information.appendChild(createElement('p', 'mt-6 max-w-3xl text-lg leading-relaxed text-white/70', movie.overview || 'Sin descripción disponible.'));

    const { release_date, budget, revenue, runtime, vote_count } = movie;

    const detailsInformation = [
        { title: 'Estreno', value: formatDate(release_date) },
        { title: 'Duración', value: runtime ? `${runtime} min` : 'Sin datos' },
        { title: 'Votos', value: Number(vote_count).toLocaleString('es-AR') },
        { title: 'Presupuesto', value: formatMoney(budget) },
        { title: 'Recaudación', value: formatMoney(revenue) },
    ]

    const stats = createElement('dl', 'mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5');
    detailsInformation.forEach((info) => {
        const stat = createElement('div', 'rounded-2xl border border-white/5 bg-white/5 p-4');
        stat.append(
            createElement('dt', 'text-xs uppercase tracking-wide text-white/40', info.title),
            createElement('dd', 'mt-1 font-semibold text-white', info.value),
        );
        stats.appendChild(stat);
    });
    information.appendChild(stats);

    body.append(poster, information);
    movieDetail.append(hero, body);
}

// Segundo fetch de la subpágina: películas recomendadas a partir de esta
async function printRecommendations(id) {
    const section = createElement('section', 'mx-auto mt-16 max-w-7xl px-4 sm:px-6');
    section.appendChild(createElement('h2', 'mb-6 text-2xl font-bold tracking-tight', 'También te puede gustar'));

    const grid = createElement('div', 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5');
    for (let i = 0; i < 5; i++) grid.appendChild(generateSkeletonCard());
    section.appendChild(grid);
    movieDetail.appendChild(section);

    const recommendations = await fetchRecommendations(id);

    // Si falla o no hay recomendaciones, no mostramos la sección
    if (!recommendations || recommendations.length === 0) {
        section.remove();
        return;
    }

    grid.innerHTML = '';
    recommendations.slice(0, 10).forEach((movie) => grid.appendChild(generateCard(movie)));
}

async function loadMovie() {
    if (!movieId) {
        printError('No se indicó qué película mostrar.');
        return;
    }

    printLoading();
    const movie = await fetchMovieDetail(movieId);

    if (!movie || !movie.id) {
        printError(navigator.onLine
            ? 'Hubo un problema al obtener los datos. Probá de nuevo en unos segundos.'
            : 'Estás sin conexión y esta película no se guardó antes. Podés volver a intentarlo cuando tengas internet.');
        return;
    }

    isMovieLoaded = true;
    printMovie(movie);
    movieDetail.appendChild(generateReviewsSection(movie.id));
    printRecommendations(movie.id);
}

// Si la película no se pudo cargar por falta de conexión, reintenta al volver
window.addEventListener('online', () => {
    if (!isMovieLoaded) loadMovie();
});

loadMovie();
