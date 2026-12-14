// Sesión de usuario con Firebase Auth (SDK compat cargado desde gstatic).
// Dibuja el área de usuario del header y avisa a las páginas cuando cambia la sesión.
// Usa firebase-config.js y las funciones compartidas de common.js

const authArea = document.getElementById('auth-area');
const isFirebaseLoaded = typeof firebase !== 'undefined';

let auth = null;
let currentUser = null;
let isAuthReady = false;
const userChangeListeners = [];

// Mensajes en español para los errores más comunes de Firebase Auth
const AUTH_ERRORS = {
    'auth/invalid-credential': 'El email o la contraseña no son correctos.',
    'auth/invalid-login-credentials': 'El email o la contraseña no son correctos.',
    'auth/wrong-password': 'El email o la contraseña no son correctos.',
    'auth/user-not-found': 'No hay ninguna cuenta con ese email.',
    'auth/email-already-in-use': 'Ya existe una cuenta con ese email. Probá ingresar.',
    'auth/invalid-email': 'El email no es válido.',
    'auth/weak-password': 'La contraseña es muy débil: usá al menos 6 caracteres.',
    'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
    'auth/network-request-failed': 'No hay conexión. Revisá tu internet e intentá de nuevo.',
    'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes.',
    'auth/unauthorized-domain': 'Este dominio no está autorizado para iniciar sesión.',
};

function getAuthErrorMessage(error) {
    return AUTH_ERRORS[error.code] || 'Ocurrió un error inesperado. Intentá de nuevo.';
}

// Nombre para mostrar: el de la cuenta, o la parte del email antes de la @ (entre 2 y 40 caracteres)
function getUserName(user) {
    const name = (user.displayName || (user.email || '').split('@')[0]).trim();
    return name.length >= 2 ? name.slice(0, 40) : 'Usuario';
}

// Permite a cada página reaccionar a los cambios de sesión (login / logout)
function onUserChange(callback) {
    userChangeListeners.push(callback);
    if (isAuthReady) callback(currentUser);
}

function notifyUserChange() {
    renderAuthArea();
    userChangeListeners.forEach((callback) => callback(currentUser));
}

// Vuelve a leer el usuario (por ejemplo, después de cambiarle el nombre al registrarse)
function refreshUser() {
    currentUser = auth.currentUser;
    notifyUserChange();
}

function getLoginURL() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    return `login.html?redirect=${encodeURIComponent(currentPage + window.location.search)}`;
}

async function logout() {
    try {
        await auth.signOut();
        showToast('Cerraste sesión. ¡Volvé pronto!', 'info');
    } catch (error) {
        console.error(error);
        showToast('No pudimos cerrar la sesión. Intentá de nuevo.', 'error');
    }
}

// ===== ÁREA DE USUARIO DEL HEADER =====
function generateAvatar(user, sizeClass = 'h-8 w-8') {
    if (user.photoURL) {
        const image = createElement('img', `${sizeClass} rounded-full object-cover`);
        image.src = user.photoURL;
        image.alt = '';
        image.referrerPolicy = 'no-referrer';
        return image;
    }

    const avatar = createElement('span', `${sizeClass} flex items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-coral-500 text-sm font-bold text-white`, getUserName(user).charAt(0).toUpperCase());
    avatar.setAttribute('aria-hidden', 'true');
    return avatar;
}

function generateLoginLink() {
    const link = createElement('a', 'flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-brand-400/60 hover:text-white');
    link.href = getLoginURL();
    link.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>';
    link.append('Ingresar');
    return link;
}

function generateUserMenu(user) {
    const wrapper = createElement('div', 'relative');

    const button = createElement('button', 'flex items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-3 text-sm font-medium text-white/80 transition-colors hover:border-brand-400/60 hover:text-white');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'true');
    button.setAttribute('aria-expanded', 'false');
    button.append(generateAvatar(user), createElement('span', 'hidden max-w-[10rem] truncate sm:inline', getUserName(user)));

    const menu = createElement('div', 'absolute right-0 top-full z-50 mt-2 hidden w-64 rounded-2xl border border-white/10 bg-surface p-2 shadow-2xl shadow-black/50');
    menu.setAttribute('role', 'menu');

    const info = createElement('div', 'flex items-center gap-3 border-b border-white/5 px-3 pb-3 pt-2');
    const texts = createElement('div', 'min-w-0');
    texts.append(
        createElement('p', 'truncate font-semibold text-white', getUserName(user)),
        createElement('p', 'truncate text-xs text-white/50', user.email || ''),
    );
    info.append(generateAvatar(user, 'h-10 w-10 shrink-0'), texts);

    const logoutButton = createElement('button', 'mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/5 hover:text-white');
    logoutButton.type = 'button';
    logoutButton.setAttribute('role', 'menuitem');
    logoutButton.innerHTML = '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>';
    logoutButton.append('Cerrar sesión');
    logoutButton.addEventListener('click', logout);

    menu.append(info, logoutButton);

    const toggleMenu = (isOpen) => {
        menu.classList.toggle('hidden', !isOpen);
        button.setAttribute('aria-expanded', isOpen);
    };

    button.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleMenu(menu.classList.contains('hidden'));
    });
    document.addEventListener('click', (event) => {
        if (!wrapper.contains(event.target)) toggleMenu(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') toggleMenu(false);
    });

    wrapper.append(button, menu);
    return wrapper;
}

function renderAuthArea() {
    if (!authArea) return;
    authArea.innerHTML = '';
    authArea.appendChild(currentUser ? generateUserMenu(currentUser) : generateLoginLink());
}

// ===== INICIO =====
if (isFirebaseLoaded) {
    firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    auth.languageCode = 'es';

    // Firebase recuerda la sesión (también sin conexión) y avisa cada vez que cambia
    auth.onAuthStateChanged((user) => {
        currentUser = user;
        isAuthReady = true;
        notifyUserChange();
    });
} else {
    // Sin el SDK (por ejemplo, primera visita sin conexión) la app sigue andando sin login
    console.warn('No se pudo cargar Firebase Auth.');
    isAuthReady = true;
    renderAuthArea();
}
