// Reseñas de películas guardadas en Firebase Firestore (API REST).
// - GET  → lista las reseñas de una película (público)
// - POST → publica una reseña nueva con el usuario logueado (Firestore la valida con firestore.rules)
// Usa firebase-config.js, auth.js y las funciones compartidas de common.js

const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;

// Mismos límites que valida el back (firestore.rules)
const REVIEW_RULES = {
    name: { min: 2, max: 40 },
    comment: { min: 10, max: 500 },
    rating: { min: 1, max: 5 },
};

const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';

function isFirebaseConfigured() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

function getReviewsURL(movieId) {
    return `${FIRESTORE_URL}/movies/${movieId}/reviews?key=${FIREBASE_CONFIG.apiKey}`;
}

// Convierte un documento de Firestore ({ fields: { name: { stringValue } } }) a un objeto simple
function parseReview(document) {
    const { fields } = document;
    return {
        id: document.name.split('/').pop(),
        name: fields.name?.stringValue || 'Anónimo',
        rating: Number(fields.rating?.integerValue || 0),
        comment: fields.comment?.stringValue || '',
        createdAt: fields.createdAt?.timestampValue || document.createTime,
    };
}

// ===== API (Firestore) =====
async function fetchReviews(movieId) {
    try {
        const data = await fetch(`${getReviewsURL(movieId)}&pageSize=100`)
            .then((response) => {
                if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
                return response.json();
            });

        // Firestore devuelve {} cuando no hay documentos
        return (data.documents || [])
            .map(parseReview)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function postReview(movieId, review, user) {
    // El token de Firebase Auth le dice a Firestore quién publica (request.auth en las reglas)
    const token = await user.getIdToken();

    const body = {
        fields: {
            userId: { stringValue: user.uid },
            name: { stringValue: getUserName(user) },
            rating: { integerValue: String(review.rating) },
            comment: { stringValue: review.comment },
            createdAt: { timestampValue: new Date().toISOString() },
        },
    };

    const response = await fetch(getReviewsURL(movieId), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });

    // 403 = las reglas de Firestore rechazaron los datos (validación del back)
    if (response.status === 403) throw new Error('invalid-review');
    if (!response.ok) throw new Error(`Error HTTP ${response.status}`);

    return parseReview(await response.json());
}

// ===== VALIDACIÓN (front) =====
// El nombre sale de la cuenta del usuario, así que acá se validan la puntuación y el comentario
function validateReview({ rating, comment }) {
    const errors = {};

    if (!Number.isInteger(rating) || rating < REVIEW_RULES.rating.min || rating > REVIEW_RULES.rating.max) {
        errors.rating = 'Elegí una puntuación de 1 a 5 estrellas.';
    }

    if (comment.length < REVIEW_RULES.comment.min) {
        errors.comment = `Contanos un poco más (mínimo ${REVIEW_RULES.comment.min} caracteres).`;
    } else if (comment.length > REVIEW_RULES.comment.max) {
        errors.comment = `El comentario puede tener hasta ${REVIEW_RULES.comment.max} caracteres.`;
    }

    return errors;
}

// ===== INTERFAZ =====
function generateStars(rating, sizeClass = 'h-4 w-4') {
    const stars = createElement('div', 'flex items-center gap-0.5');
    stars.setAttribute('aria-label', `${rating} de 5 estrellas`);
    for (let i = 1; i <= 5; i++) {
        const color = i <= rating ? 'text-amber-400' : 'text-white/15';
        stars.insertAdjacentHTML('beforeend', `<svg class="${sizeClass} ${color}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}" /></svg>`);
    }
    return stars;
}

function generateReviewItem(review) {
    const item = createElement('li', 'rounded-2xl border border-white/5 bg-white/5 p-5');

    const header = createElement('div', 'flex items-center gap-3');
    const avatar = createElement('span', 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-coral-500 font-bold text-white', review.name.charAt(0).toUpperCase());
    avatar.setAttribute('aria-hidden', 'true');

    const meta = createElement('div', 'flex-1');
    meta.append(
        createElement('p', 'font-semibold text-white', review.name),
        createElement('p', 'text-xs text-white/40', formatDate(review.createdAt?.slice(0, 10))),
    );

    header.append(avatar, meta, generateStars(review.rating));
    item.append(header, createElement('p', 'mt-3 whitespace-pre-line leading-relaxed text-white/70', review.comment));
    return item;
}

function printReviewList(list, reviews) {
    list.innerHTML = '';

    if (reviews.length === 0) {
        list.appendChild(createElement('li', 'rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center text-white/50', 'Todavía no hay reseñas. ¡Sé la primera persona en opinar!'));
        return;
    }

    reviews.forEach((review) => list.appendChild(generateReviewItem(review)));
}

async function loadReviews(list, movieId) {
    list.innerHTML = '';
    for (let i = 0; i < 2; i++) list.appendChild(createElement('li', 'skeleton h-28 rounded-2xl'));

    const reviews = await fetchReviews(movieId);

    if (!reviews) {
        list.innerHTML = '';
        list.appendChild(createElement('li', 'rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center text-white/50',
            navigator.onLine ? 'No pudimos cargar las reseñas.' : 'Las reseñas se ven cuando tenés conexión.'));
        return;
    }

    printReviewList(list, reviews);
}

const INPUT_CLASS = 'mt-2 w-full rounded-xl border border-white/10 bg-ink/60 px-4 py-3 text-white placeholder-white/30 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/30 aria-[invalid=true]:border-coral-500 aria-[invalid=true]:ring-coral-500/20';

function generateField(id, labelText, input) {
    const field = createElement('div');
    const label = createElement('label', 'text-sm font-medium text-white/80', labelText);
    label.htmlFor = id;

    const error = createElement('p', 'mt-1.5 hidden text-sm text-coral-400');
    error.id = `${id}-error`;
    input.id = id;
    input.setAttribute('aria-describedby', error.id);

    field.append(label, input, error);
    return field;
}

function generateRatingInput() {
    const fieldset = createElement('fieldset');
    fieldset.appendChild(createElement('legend', 'text-sm font-medium text-white/80', 'Puntuación'));

    const group = createElement('div', 'mt-2 flex gap-1');
    group.id = 'review-rating';
    group.setAttribute('aria-describedby', 'review-rating-error');

    for (let i = 1; i <= 5; i++) {
        const label = createElement('label', 'cursor-pointer rounded-lg p-1 text-white/20 transition hover:scale-110');
        label.title = `${i} ${i === 1 ? 'estrella' : 'estrellas'}`;

        const radio = createElement('input', 'peer sr-only');
        radio.type = 'radio';
        radio.name = 'rating';
        radio.value = i;
        radio.setAttribute('aria-label', label.title);

        label.append(radio);
        label.insertAdjacentHTML('beforeend', `<svg class="h-8 w-8 rounded peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${STAR_PATH}" /></svg>`);
        group.appendChild(label);
    }

    // Pinta las estrellas hasta la elegida
    group.addEventListener('change', (event) => {
        const value = Number(event.target.value);
        group.querySelectorAll('label').forEach((label, index) => {
            label.classList.toggle('text-amber-400', index < value);
            label.classList.toggle('text-white/20', index >= value);
        });
    });

    const error = createElement('p', 'mt-1.5 hidden text-sm text-coral-400');
    error.id = 'review-rating-error';

    fieldset.append(group, error);
    return fieldset;
}

function showFieldError(form, field, message) {
    const input = form.querySelector(`#review-${field}`);
    const error = form.querySelector(`#review-${field}-error`);
    input.setAttribute('aria-invalid', Boolean(message));
    error.textContent = message || '';
    error.classList.toggle('hidden', !message);
}

// Sin sesión: invita a ingresar para poder opinar
function generateLoginPrompt() {
    const card = createElement('div', 'flex flex-col items-center rounded-3xl border border-white/10 bg-surface/80 p-8 text-center');
    card.innerHTML = '<svg class="mb-4 h-10 w-10 text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>';
    card.append(
        createElement('h3', 'text-xl font-bold', '¿Ya la viste?'),
        createElement('p', 'mt-2 text-white/60', 'Ingresá a tu cuenta para dejar tu reseña y puntuar esta película.'),
    );

    const link = createElement('a', 'mt-6 rounded-full bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600', 'Ingresar para opinar');
    link.href = `${getLoginURL()}`;
    card.appendChild(link);
    return card;
}

function generateReviewForm(movieId, user, onPublished) {
    const form = createElement('form', 'space-y-5 rounded-3xl border border-white/10 bg-surface/80 p-6 sm:p-8');
    form.noValidate = true; // La validación la hacemos nosotros para mostrar mensajes propios

    form.appendChild(createElement('h3', 'text-xl font-bold', 'Dejá tu reseña'));

    // Muestra con qué cuenta se va a publicar
    const author = createElement('div', 'flex items-center gap-3 rounded-2xl bg-white/5 p-3');
    const authorText = createElement('p', 'text-sm text-white/60', 'Publicás como ');
    authorText.appendChild(createElement('strong', 'font-semibold text-white', getUserName(user)));
    author.append(generateAvatar(user, 'h-9 w-9 shrink-0'), authorText);
    form.appendChild(author);

    const commentInput = createElement('textarea', `${INPUT_CLASS} min-h-32 resize-y`);
    commentInput.name = 'comment';
    commentInput.maxLength = REVIEW_RULES.comment.max;
    commentInput.placeholder = '¿Qué te pareció la película?';

    const counter = createElement('p', 'mt-1 text-right text-xs text-white/40', `0/${REVIEW_RULES.comment.max}`);
    commentInput.addEventListener('input', () => {
        counter.textContent = `${commentInput.value.length}/${REVIEW_RULES.comment.max}`;
    });

    const commentField = generateField('review-comment', 'Comentario', commentInput);
    commentField.appendChild(counter);

    const submitButton = createElement('button', 'w-full rounded-full bg-brand-500 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto', 'Publicar reseña');
    submitButton.type = 'submit';

    form.append(generateRatingInput(), commentField, submitButton);

    const getFormData = () => ({
        rating: Number(form.querySelector('input[name="rating"]:checked')?.value || 0),
        comment: commentInput.value.trim(),
    });

    let wasSubmitted = false;

    const renderErrors = () => {
        const errors = validateReview(getFormData());
        ['rating', 'comment'].forEach((field) => showFieldError(form, field, errors[field]));
        return errors;
    };

    // Después del primer intento, valida mientras se escribe
    form.addEventListener('input', () => { if (wasSubmitted) renderErrors(); });
    form.addEventListener('change', () => { if (wasSubmitted) renderErrors(); });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        wasSubmitted = true;

        const errors = renderErrors();
        const firstError = Object.keys(errors)[0];
        if (firstError) {
            const target = firstError === 'rating' ? form.querySelector('input[name="rating"]') : form.querySelector(`#review-${firstError}`);
            target.focus();
            return;
        }

        if (!navigator.onLine) {
            showToast('Necesitás conexión para publicar tu reseña.', 'warning');
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Publicando...';

        try {
            await postReview(movieId, getFormData(), user);
            showToast('¡Gracias! Tu reseña se publicó.', 'success');

            form.reset();
            wasSubmitted = false;
            counter.textContent = `0/${REVIEW_RULES.comment.max}`;
            form.querySelector('#review-rating').dispatchEvent(new Event('change'));
            ['rating', 'comment'].forEach((field) => showFieldError(form, field, ''));

            onPublished();
        } catch (error) {
            console.error(error);
            showToast(error.message === 'invalid-review'
                ? 'El servidor rechazó la reseña: revisá los datos e intentá de nuevo.'
                : 'No pudimos publicar tu reseña. Intentá de nuevo en unos segundos.', 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Publicar reseña';
        }
    });

    return form;
}

// Crea la sección de reseñas de una película (formulario + listado)
function generateReviewsSection(movieId) {
    const section = createElement('section', 'mx-auto mt-16 max-w-7xl px-4 sm:px-6');
    section.id = 'reviews';
    section.appendChild(createElement('h2', 'mb-6 text-2xl font-bold tracking-tight', 'Reseñas'));

    if (!isFirebaseConfigured()) {
        console.warn('Firebase no está configurado: completá firebase-config.js para habilitar las reseñas.');
        section.appendChild(createElement('p', 'rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center text-white/50', 'Las reseñas todavía no están disponibles.'));
        return section;
    }

    const layout = createElement('div', 'grid items-start gap-8 lg:grid-cols-[2fr_3fr]');
    const formArea = createElement('div');
    const list = createElement('ul', 'space-y-4');
    list.setAttribute('aria-live', 'polite');

    layout.append(formArea, list);
    section.appendChild(layout);

    // Con sesión se muestra el formulario; sin sesión, la invitación a ingresar
    onUserChange((user) => {
        formArea.innerHTML = '';
        formArea.appendChild(user
            ? generateReviewForm(movieId, user, () => loadReviews(list, movieId))
            : generateLoginPrompt());
    });

    loadReviews(list, movieId);

    return section;
}
