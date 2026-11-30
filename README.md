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
- [ ] Precaching de todos los elementos necesarios para la carga inicial _(parcial: falta `assets/logo.png` y las imágenes externas)_
- [x] Incluir manifiesto correctamente
- [x] Navegación principal (home) con listado de artículos / elementos
- [x] Vista ampliada o detalle de artículos (en subpágina o bien en modal)
- [ ] Uso de persistencia (localStorage) que se vea reflejado en la interacción
- [x] Al menos un consumo de datos a servidor por GET usando API externa (salvo la PokeApi usada en el parcial 1). Opcionalmente: se puede optar por la creación de una API propia (como en el ejemplo de la FitoApi visto en clase).
- [ ] Botón de instalación (que se oculte post instalación) _(parcial: el botón existe pero no tiene lógica de instalación)_
- [ ] Navegación secundaria

### Para llegar al 8

Realizar una aplicación web que funciona completamente offline.

- [x] Uso de estrategia de cacheo dinámico
- [ ] Vista ampliada o detalle de artículos (en subpágina) realizando nuevo fetch _(parcial: hace nuevo fetch, pero en un popup, no en subpágina)_
- [x] Uso de async/await por lo menos una vez
- [ ] Al menos un envío de datos a servidor por POST (por ejemplo API PHP)
- [ ] Interacción funcional: si el envío o recepción HTTP falla debería saberlo el usuario, por ejemplo mostrando un mensaje (como un Toast)
- [x] Uso de biblioteca CSS usando UI mobile (como Materialize) _(con Tailwind; confirmar que sea válido)_
- [ ] Uso básico de **IndexedDB o Firebase Firestore**
- [ ] Validación de datos en el back (con fines de testeo)
- [x] Uso combinado de promise y async-await
- [ ] Indicar mediante un mensaje los cambios en la conexión (online/offline)

### Para llegar al 10

- [x] Uso apropiado de GitHub para registro de cambios (commit a commit)
- [ ] Uso apropiado de convenciones de nomenclatura JS y estilos
- [ ] Uso de Firebase Auth y Firebase Firestore
- [ ] Debe haber algún formulario que esté validado

### Plus

- [ ] Despliegue a entorno productivo (por ejemplo Firebase Hosting o Vercel)
- [ ] Incluir un login funcional con Firebase Auth y Firebase Firestore
