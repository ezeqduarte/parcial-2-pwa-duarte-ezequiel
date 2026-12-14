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
- [ ] Uso apropiado de convenciones de nomenclatura JS y estilos
- [ ] Uso de Firebase Auth y Firebase Firestore
- [x] Debe haber algún formulario que esté validado

### Plus

- [ ] Despliegue a entorno productivo (por ejemplo Firebase Hosting o Vercel)
- [ ] Incluir un login funcional con Firebase Auth y Firebase Firestore

## Configuración de Firebase (reseñas)

Las reseñas de cada película se guardan en **Firebase Firestore** usando su API REST:
`GET` para listarlas y `POST` para publicar una nueva (ver `reviews.js`).

1. Entrá a la [consola de Firebase](https://console.firebase.google.com) y creá un proyecto.
2. En **Compilación → Firestore Database**, creá la base de datos (en modo producción).
3. En la pestaña **Reglas**, pegá el contenido de `firestore.rules` y tocá **Publicar**.
4. En **Configuración del proyecto → General → Tus apps**, agregá una **app web** y copiá
   `apiKey` y `projectId` en `firebase-config.js`.
5. Subí la versión de `STORE` en `serviceWorker.js` para que se actualice la caché.

### Validación en el back

`firestore.rules` valida cada reseña en el servidor: solo acepta los campos `name` (2 a 40
caracteres), `rating` (entero de 1 a 5), `comment` (10 a 500 caracteres) y `createdAt` (la fecha
del envío). Si algo no cumple, Firestore responde **403** y no guarda nada.

Para probarlo salteando la validación del formulario, en PowerShell (reemplazá `PROJECT_ID` y `API_KEY`):

```powershell
$body = '{"fields":{"name":{"stringValue":"A"},"rating":{"integerValue":"9"},"comment":{"stringValue":"corto"},"createdAt":{"timestampValue":"2020-01-01T00:00:00Z"}}}'
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body $body -Uri 'https://firestore.googleapis.com/v1/projects/PROJECT_ID/databases/(default)/documents/movies/550/reviews?key=API_KEY'
```

La respuesta esperada es un error `403 PERMISSION_DENIED`.
