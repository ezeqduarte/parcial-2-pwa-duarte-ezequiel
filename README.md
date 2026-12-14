# parcial-2-pwa-duarte-ezequiel

## Consigna Parcial 2: Aplicaciones web progresivas

Diseño y Programación Web — Aplicaciones web progresivas

### Consignas para la entrega del parcial

- Para la entrega del presente parcial, debe trabajarse sobre un repositorio de GitHub, con ambos integrantes agregados.
  - **parcial-2-pwa-[apellido1]-[apellido2]**
  - TODO EN MINÚSCULAS Y UTILIZANDO EL GUIÓN MEDIO COMO SEPARADOR.
  - Ejemplo: **parcial-2-pwa-medina-moreno**
  - _En caso de incumplir con el formato del nombre, se restará automáticamente dos puntos, pudiendo desaprobar por este error el parcial._
- La entrega será mediante _DV Campus_.
- **Fecha de entrega:** la fecha de entrega será hasta 24 hs de la fecha acordada.

### Para llegar al 4

Realizar una aplicación web que funciona completamente offline.

- [x] Interfaz amigable con el usuario, con uso de Service Worker
- [x] Precaching de todos los elementos necesarios para la carga inicial
- [x] Incluir manifiesto correctamente
- [x] Navegación principal (home) con listado de artículos / elementos
- [x] Vista ampliada o detalle de artículos (en subpágina o bien en modal)
- [x] Uso de persistencia (localStorage) que se vea reflejado en la interacción
- [x] Al menos un consumo de datos a servidor por GET usando API externa (salvo la PokeApi usada en el parcial 1). Opcionalmente: se puede optar por la creación de una API propia (como en el ejemplo de la FitoApi visto en clase).
- [x] Botón de instalación (que se oculte post instalación)
- [x] Navegación secundaria

### Para llegar al 8

Realizar una aplicación web que funciona completamente offline.

- [x] Uso de estrategia de cacheo dinámico
- [x] Vista ampliada o detalle de artículos (en subpágina) realizando nuevo fetch
- [x] Uso de async/await por lo menos una vez
- [x] Al menos un envío de datos a servidor por POST (por ejemplo API PHP)
- [x] Interacción funcional: si el envío o recepción HTTP falla debería saberlo el usuario, por ejemplo mostrando un mensaje (como un Toast)
- [x] Uso de biblioteca CSS usando UI mobile (como Materialize) _(con Tailwind; confirmar que sea válido)_
- [x] Uso básico de **IndexedDB o Firebase Firestore**
- [x] Validación de datos en el back (con fines de testeo)
- [x] Uso combinado de promise y async-await
- [x] Indicar mediante un mensaje los cambios en la conexión (online/offline)

### Para llegar al 10

- [x] Uso apropiado de GitHub para registro de cambios (commit a commit)
- [x] Uso apropiado de convenciones de nomenclatura JS y estilos
- [x] Uso de Firebase Auth y Firebase Firestore
- [x] Debe haber algún formulario que esté validado

### Plus

- [x] Despliegue a entorno productivo (por ejemplo Firebase Hosting o Vercel) → https://moviebox-pwa.web.app
- [x] Incluir un login funcional con Firebase Auth y Firebase Firestore

## Despliegue (Firebase Hosting)

La app está publicada en **https://moviebox-pwa.web.app** (plan gratuito Spark).

`firebase.json` publica la carpeta del proyecto, sin los archivos que no son de la app (README, consignas,
reglas, `.git`, archivos ocultos), y le indica al navegador que no guarde en caché `service-worker.js`
para que las actualizaciones lleguen enseguida.

Para publicar una versión nueva (subí antes `CACHE_NAME` en `service-worker.js`):

```powershell
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

## Firebase

El proyecto de Firebase es **moviebox-pwa** (plan gratuito Spark). Los datos de conexión están en
`firebase-config.js`.

### Login (Firebase Auth)

- `login.html` / `login.js`: ingreso con email y contraseña, registro, recuperar contraseña y acceso con Google.
  Los formularios se validan en el front (formato de email, contraseña de 6+ caracteres con letras y números,
  confirmación de contraseña y nombre de 2 a 40 caracteres).
- `auth.js`: mantiene la sesión (también sin conexión) y dibuja en el header el botón "Ingresar" o el menú de la cuenta.
- En la consola de Firebase están habilitados los métodos **Correo electrónico/contraseña** y **Google**, y
  `127.0.0.1` está en los dominios autorizados (para probar con Live Server).

### Reseñas (Firestore)

Las reseñas de cada película se guardan en **Firebase Firestore** usando su API REST (ver `reviews.js`):
`GET` para listarlas (público) y `POST` para publicar una nueva, enviando el token del usuario logueado.

### Validación en el back

`firestore.rules` valida cada reseña en el servidor:

- Hay que tener **sesión iniciada**, y `userId` tiene que ser el del usuario logueado.
- Solo acepta los campos `userId`, `name` (2 a 40 caracteres), `rating` (entero de 1 a 5),
  `comment` (10 a 500 caracteres) y `createdAt` (la fecha del envío, ±5 minutos).
- Nadie puede editar ni borrar reseñas.

Si algo no cumple, Firestore responde **403** y no guarda nada. Para probarlo salteando la app, en PowerShell:

```powershell
$body = '{"fields":{"userId":{"stringValue":"otro"},"name":{"stringValue":"A"},"rating":{"integerValue":"9"},"comment":{"stringValue":"corto"},"createdAt":{"timestampValue":"2020-01-01T00:00:00Z"}}}'
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body $body -Uri 'https://firestore.googleapis.com/v1/projects/moviebox-pwa/databases/(default)/documents/movies/550/reviews?key=AIzaSyCQopyuiCbWzuoeOH25y9HnXsI1FvswYfA'
```

La respuesta esperada es un error `403 PERMISSION_DENIED`.

Si cambiás `firestore.rules`, pegá el contenido en **Firestore Database → Reglas** de la consola y tocá **Publicar**.

## Convenciones de nombres

| Qué | Convención | Ejemplos |
|---|---|---|
| Archivos | kebab-case | `service-worker.js`, `firebase-config.js`, `index.css` |
| Ids y clases CSS | kebab-case | `#movies-grid`, `#install-button`, `.auth-input`, `.field-error` |
| Variables y funciones JS | camelCase | `currentCategory`, `showToast()`, `fetchMovieDetail()` |
| Constantes fijas | UPPER_SNAKE_CASE | `API_URL`, `CACHE_NAME`, `TMDB_REQUEST_OPTIONS`, `REVIEW_RULES` |
| Booleanos | prefijo `is` | `isMovieLoaded`, `isAuthReady`, `isProcessing` |

Prefijos de funciones según lo que hacen:

- `get...` devuelve un dato o una URL (`getFavorites`, `getDetailURL`, `getLoginURL`).
- `fetch...` / `post...` hacen una petición a una API (`fetchMovies`, `fetchReviews`, `postReview`).
- `generate...` crea y devuelve un elemento del DOM sin insertarlo (`generateCard`, `generateReviewForm`).
- `print...` / `render...` dibujan en la página (`printCards`, `printMovie`, `renderAuthArea`).
- `show...` / `hide...` muestran u ocultan algo (`showView`, `showToast`, `hideInstallButton`).
- `validate...` devuelven los errores de un formulario (`validateReview`, `validateRegister`).

Estilo del código: comillas simples, punto y coma al final de cada sentencia, `const` por defecto y `let`
solo si el valor cambia, `===` para comparar, y comentarios en español con secciones `// ===== NOMBRE =====`.
