// Página de login: ingreso con email, registro, recuperar contraseña y acceso con Google.
// Usa auth.js y las funciones compartidas de common.js

const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authTitle = document.getElementById('auth-title');
const googleButton = document.getElementById('google-button');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_MIN_LENGTH = 6;
const NAME_RULES = { min: 2, max: 40 };

// Mientras se procesa un ingreso no redirigimos solos (por ejemplo, para guardar el nombre al registrarse)
let isProcessing = false;

// ===== REDIRECCIÓN =====
// Solo se permite volver a páginas propias (ej: detail.html?id=550), nunca a otro sitio
function getRedirectURL() {
    const redirect = new URLSearchParams(window.location.search).get('redirect') || '';
    return /^(index|detail)\.html(\?[\w=&%.-]*)?$/.test(redirect) ? redirect : 'index.html';
}

function goToRedirect() {
    window.location.replace(getRedirectURL());
}

// Si ya hay una sesión abierta, no tiene sentido mostrar el login
onUserChange((user) => {
    if (user && !isProcessing) goToRedirect();
});

// ===== PESTAÑAS =====
const TAB_ACTIVE_CLASSES = ['bg-brand-500', 'text-white', 'shadow-lg', 'shadow-brand-500/30'];
const TAB_INACTIVE_CLASSES = ['text-white/60', 'hover:text-white'];

function showTab(tabName) {
    const isLogin = tabName === 'login';

    loginForm.classList.toggle('hidden', !isLogin);
    registerForm.classList.toggle('hidden', isLogin);

    [[loginTab, isLogin], [registerTab, !isLogin]].forEach(([tab, isActive]) => {
        tab.setAttribute('aria-selected', isActive);
        tab.classList.remove(...TAB_ACTIVE_CLASSES, ...TAB_INACTIVE_CLASSES);
        tab.classList.add(...(isActive ? TAB_ACTIVE_CLASSES : TAB_INACTIVE_CLASSES));
    });

    authTitle.textContent = isLogin ? 'Ingresá a MovieBox' : 'Creá tu cuenta';
}

loginTab.addEventListener('click', () => showTab('login'));
registerTab.addEventListener('click', () => showTab('register'));
showTab(window.location.hash === '#registro' ? 'register' : 'login');

// ===== VALIDACIÓN =====
function validateEmail(email) {
    if (!email) return 'Escribí tu email.';
    if (!EMAIL_REGEX.test(email)) return 'El email no tiene un formato válido (ej: nombre@mail.com).';
    return '';
}

function validateLogin({ email, password }) {
    return {
        email: validateEmail(email),
        password: password ? '' : 'Escribí tu contraseña.',
    };
}

function validateRegister({ name, email, password, confirm }) {
    const errors = { email: validateEmail(email) };

    if (name.length < NAME_RULES.min) errors.name = `Tu nombre tiene que tener al menos ${NAME_RULES.min} caracteres.`;
    else if (name.length > NAME_RULES.max) errors.name = `Tu nombre puede tener hasta ${NAME_RULES.max} caracteres.`;

    if (password.length < PASSWORD_MIN_LENGTH) errors.password = `La contraseña tiene que tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
    else if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) errors.password = 'Usá al menos una letra y un número.';

    if (!confirm) errors.confirm = 'Repetí la contraseña.';
    else if (confirm !== password) errors.confirm = 'Las contraseñas no coinciden.';

    return errors;
}

function showErrors(form, prefix, errors) {
    form.querySelectorAll('input').forEach((input) => {
        const field = input.name;
        const message = errors[field] || '';
        const error = document.getElementById(`${prefix}-${field}-error`);
        input.setAttribute('aria-invalid', Boolean(message));
        error.textContent = message;
        error.classList.toggle('hidden', !message);
    });

    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
}

function getFormValues(form) {
    const values = {};
    form.querySelectorAll('input').forEach((input) => {
        values[input.name] = input.type === 'password' ? input.value : input.value.trim();
    });
    return values;
}

// Valida mientras se escribe, pero solo después del primer intento de envío
function enableLiveValidation(form, prefix, validate) {
    form.addEventListener('input', () => {
        if (!form.dataset.submitted) return;
        const errors = validate(getFormValues(form));
        form.querySelectorAll('input').forEach((input) => {
            const message = errors[input.name] || '';
            const error = document.getElementById(`${prefix}-${input.name}-error`);
            input.setAttribute('aria-invalid', Boolean(message));
            error.textContent = message;
            error.classList.toggle('hidden', !message);
        });
    });
}

enableLiveValidation(loginForm, 'login', validateLogin);
enableLiveValidation(registerForm, 'register', validateRegister);

// ===== ENVÍO =====
function setLoading(form, isLoading, text) {
    const button = form.querySelector('button[type="submit"]');
    if (!button.dataset.text) button.dataset.text = button.textContent;
    button.disabled = isLoading;
    button.textContent = isLoading ? text : button.dataset.text;
    googleButton.disabled = isLoading;
}

function checkConnection() {
    if (navigator.onLine) return true;
    showToast('Necesitás conexión para ingresar o crear tu cuenta.', 'warning');
    return false;
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginForm.dataset.submitted = 'true';

    const values = getFormValues(loginForm);
    if (!showErrors(loginForm, 'login', validateLogin(values)) || !checkConnection()) return;

    isProcessing = true;
    setLoading(loginForm, true, 'Ingresando...');

    try {
        const { user } = await auth.signInWithEmailAndPassword(values.email, values.password);
        showToast(`¡Hola de nuevo, ${getUserName(user)}!`, 'success');
        goToRedirect();
    } catch (error) {
        console.error(error);
        showToast(getAuthErrorMessage(error), 'error');
        isProcessing = false;
        setLoading(loginForm, false);
    }
});

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    registerForm.dataset.submitted = 'true';

    const values = getFormValues(registerForm);
    if (!showErrors(registerForm, 'register', validateRegister(values)) || !checkConnection()) return;

    isProcessing = true;
    setLoading(registerForm, true, 'Creando cuenta...');

    try {
        const { user } = await auth.createUserWithEmailAndPassword(values.email, values.password);
        await user.updateProfile({ displayName: values.name });
        refreshUser();
        showToast(`¡Bienvenido/a a MovieBox, ${values.name}!`, 'success');
        goToRedirect();
    } catch (error) {
        console.error(error);
        showToast(getAuthErrorMessage(error), 'error');
        isProcessing = false;
        setLoading(registerForm, false);
    }
});

// Recuperar contraseña: manda un email para crear una nueva
document.getElementById('forgot-password').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value.trim();
    const emailError = validateEmail(email);

    if (emailError) {
        showErrors(loginForm, 'login', { email: 'Escribí tu email y volvé a tocar "¿Olvidaste tu contraseña?".' });
        return;
    }
    if (!checkConnection()) return;

    try {
        await auth.sendPasswordResetEmail(email);
        showToast(`Si existe una cuenta con ${email}, te mandamos un email para crear una contraseña nueva.`, 'success', 6000);
    } catch (error) {
        console.error(error);
        showToast(getAuthErrorMessage(error), 'error');
    }
});

// Acceso con Google (ventana emergente; si el navegador la bloquea, redirige a Google)
googleButton.addEventListener('click', async () => {
    if (!checkConnection()) return;

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    isProcessing = true;
    googleButton.disabled = true;

    try {
        const { user } = await auth.signInWithPopup(provider);
        showToast(`¡Hola, ${getUserName(user)}!`, 'success');
        goToRedirect();
    } catch (error) {
        console.error(error);
        isProcessing = false;
        googleButton.disabled = false;

        if (error.code === 'auth/popup-blocked' || error.code === 'auth/operation-not-supported-in-this-environment') {
            auth.signInWithRedirect(provider);
        } else if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
            showToast(getAuthErrorMessage(error), 'error');
        }
    }
});

// Si el SDK no cargó (sin conexión en la primera visita), deshabilita los formularios
if (!isFirebaseLoaded) {
    document.querySelectorAll('#login-form button, #register-form button, #google-button').forEach((button) => { button.disabled = true; });
    showToast('El inicio de sesión necesita conexión a internet.', 'warning', 6000);
}
