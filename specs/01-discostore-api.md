# SPEC 01 — DiscoStore API

> **Status:** aprobado· **Depends on:** — · **Date:** 2026-06-15
> **Objective:** API REST con Express que administra un catálogo de álbumes de música usando SQLite como persistencia y Zod para validación.

## Scope

**In:**

- Servidor Express con ESM (`import`), rutas REST para álbumes (GET, POST, PUT, DELETE).
- SQLite (`node:sqlite` DatabaseSync) como base de datos, poblada desde un JSON inicial.
- Validación de entradas con Zod (body en POST/PUT, params en rutas dinámicas).
- Ruta raíz `/` con información de la API.
- Ruta `/albumes` (GET lista, POST crea).
- Ruta `/album/:slug` (GET detalle, PUT parcial, DELETE).
- Ruta `/genero/:genero` (GET slugs por género).
- Ruta `/search/:text` (GET búsqueda en todos los campos).
- Archivos estáticos desde `public/` vía `express.static()` para imágenes.
- Slug generado automáticamente en el servidor a partir del título.
- Mínimo 6 álbumes en el JSON inicial.
- `.env` para `PORT` y `HOST`.
- Patrón repositorio separando datos de controladores.
- Códigos HTTP: 200, 201 (con `Location`), 204, 400, 404, 409.
- `README.md` y `REFERENCIAS.md`.

**Out of scope (para futuras specs):**

- Autenticación o autorización.
- Paginación de resultados.
- Subida de imágenes (se asume que ya están en `public/`).
- Frontend o cliente consumidor.
- Tests automatizados.
- Despliegue o Docker.

## Data model

```sql
CREATE TABLE albumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  artista TEXT NOT NULL,
  genero TEXT NOT NULL,
  anio INTEGER NOT NULL,
  sello TEXT NOT NULL,
  pistas INTEGER NOT NULL,
  imagen TEXT,
  slug TEXT UNIQUE NOT NULL,
  resumen TEXT,
  descripcion TEXT
);
```

```js
// Ejemplo de álbum
{
  titulo: "Thriller",
  artista: "Michael Jackson",
  genero: "Pop",
  anio: 1982,
  sello: "Epic",
  pistas: 9,
  imagen: "thriller.avif",
  slug: "thriller",
  resumen: "El album mas vendido de la historia.",
  descripcion: "Album de Michael Jackson que redefinio la musica pop de los anos 80."
}
```

Convenciones:

- `slug` se genera en el servidor a partir de `titulo` (lowercase, espacios → guiones, sin caracteres especiales).
- `slug` es `UNIQUE` en la BD — un POST con slug duplicado produce 409.
- `anio` es INTEGER (no string).
- `pistas` es INTEGER positivo.
- `imagen` es solo el nombre del archivo (ej: `"thriller.avif"`), servido desde `public/`.

## Implementation plan

1. **Inicializar proyecto.** `pnpm init`, instalar dependencias (`express`, `zod`, `dotenv`), devDependencies (`nodemon`). Configurar `"type": "module"` en `package.json`. Crear `.env` con `PORT` y `HOST`. Crear `index.js` con servidor Express básico escuchando en `.env`. Servidor funcional: `GET /` devuelve info de la API.

2. **Crear datos iniciales.** Crear `data/albumes.json` con mínimo 6 álbumes. Crear `data/CREATE.sql` con el `CREATE TABLE albumes`. Crear script `data/createdb.js` que lee el SQL, crea la BD SQLite y puebla desde el JSON. Ejecutar y verificar que `data/discostore.db` existe con datos.

3. **Capa repositorio.** Crear `data/albumes.js` que conecta a SQLite y exporta: `getAll()`, `getBySlug(slug)`, `getByGenero(genero)`, `search(text)`, `create(album)`, `update(slug, campos)`, `remove(slug)`. Todas las consultas usan `db.prepare()`.

4. **Esquemas Zod.** Crear `routes/albumes/album.schema.js` con esquemas para: creación (POST, todos los campos requeridos excepto `slug` que genera el server) y actualización parcial (PUT, todos opcionales). Crear `routes/albumes/search.schema.js` y `routes/albumes/genero.schema.js` para validar params.

5. **Controladores GET.** Crear controladores en `routes/albumes/`: `getAll.js` (GET `/albumes` → 200 + slugs), `getBySlug.js` (GET `/album/:slug` → 200 o 404), `getByGenero.js` (GET `/genero/:genero` → 200 + slugs), `search.js` (GET `/search/:text` → 200 + slugs). Cada uno importa del repositorio.

6. **Controladores de escritura.** Crear `routes/albumes/create.js` (POST `/albumes` → genera slug, valida con Zod, inserta, 201 + `Location` o 409 si slug duplicado). Crear `routes/albumes/update.js` (PUT `/album/:slug` → valida con Zod, actualiza parcial, 200 o 404). Crear `routes/albumes/remove.js` (DELETE `/album/:slug` → 204 o 404).

7. **Wire de rutas y estáticos.** En `index.js` registrar todos los controladores, `app.use(express.json())`, `express.static("public")`, y catch-all 404. Verificar todas las rutas con peticiones manuales.

8. **Documentación.** Crear `README.md` (cómo ejecutar el servidor y poblar la base de datos) y `REFERENCIAS.md` (fuentes consultadas).

## Acceptance criteria

- [ ] `GET /` devuelve 200 con información descriptiva de la API.
- [ ] `GET /albumes` devuelve 200 con un array de slugs de todos los álbumes.
- [ ] `GET /album/:slug` devuelve 200 con el objeto completo del álbum si existe.
- [ ] `GET /album/:slug` devuelve 404 con JSON de error si el slug no existe.
- [ ] `GET /genero/:genero` devuelve 200 con array de slugs filtrados por género.
- [ ] `GET /genero/:genero` devuelve array vacío `[]` si no hay álbumes de ese género.
- [ ] `GET /search/:text` devuelve 200 con array de slugs que coinciden en cualquier campo.
- [ ] `POST /albumes` con body válido devuelve 201, cabecera `Location: /album/:slug`, y el slug se genera automáticamente del título.
- [ ] `POST /albumes` con slug ya existente devuelve 409 con JSON de error.
- [ ] `POST /albumes` con body inválido (Zod) devuelve 400 con JSON de error.
- [ ] `PUT /album/:slug` con body válido actualiza parcialmente y devuelve 200.
- [ ] `PUT /album/:slug` con slug inexistente devuelve 404.
- [ ] `PUT /album/:slug` con body inválido (Zod) devuelve 400.
- [ ] `DELETE /album/:slug` con slug existente devuelve 204 sin cuerpo.
- [ ] `DELETE /album/:slug` con slug inexistente devuelve 404.
- [ ] `GET /imagenes/thriller.avif` sirve el archivo estático desde `public/`.
- [ ] Cualquier ruta inexistente devuelve 404 con JSON de error.
- [ ] El archivo `.env` define `PORT` y `HOST` y el servidor los utiliza.
- [ ] La BD SQLite se crea y puebla ejecutando `node data/createdb.js`.
- [ ] `README.md` documenta cómo ejecutar el servidor y poblar la base de datos.
- [ ] `REFERENCIAS.md` lista las fuentes consultadas.
- [ ] El repositorio tiene commits incrementales que evidencian el avance.

## Decisions

- **Sí:** `node:sqlite` (DatabaseSync) nativo de Node 22+. Es lo que muestran las slides del curso, sin dependencias externas como `better-sqlite3`.
- **No:** `better-sqlite3` o ORMs (Prisma, Drizzle). No se vieron en el curso y se penalizaría.
- **Sí:** Slug generado en el servidor a partir del título. Evita que el cliente tenga que conocer la lógica de slugificación y garantiza consistencia.
- **No:** Slug enviado por el cliente. Acoplaría al cliente con la lógica de generación.
- **Sí:** PUT como actualización parcial. Permite modificar campos individuales sin requerir el objeto completo.
- **No:** PATCH como método separado. PUT parcial es suficiente y simplifica la API.
- **Sí:** Búsqueda en todos los campos (JSON.stringify del registro). Es el patrón exacto de las slides (`/search/:text`).
- **No:** Búsqueda solo en `titulo` y `descripcion`. El usuario pidió explícitamente "en todos".
- **Sí:** `express.static("public")` para imágenes. Patrón visto en las slides.
- **No:** Ruta custom `/imagenes/*` con lógica propia. `express.static` ya resuelve esto sin código adicional; la ruta `/imagenes/thriller.avif` se resuelve colocando los archivos en `public/imagenes/`.
- **Sí:** `dotenv` para configuración. Estándar de la industria para archivos `.env`.
- **No:** Variables de entorno hardcoded en el código. El requisito explícitamente pide `.env`.
- **Sí:** Estructura `routes/albumes/` con un archivo por controlador + esquemas Zod separados. Es el patrón exacto de las slides (`routes/games/search.js`, `routes/games/search.schema.js`).
- **No:** Todo en un solo archivo. No escala y no sigue el patrón del curso.

## Risks

| Risk | Mitigation |
| --- | --- |
| Dos álbumes con títulos que generan el mismo slug (ej: "The Wall" y "The Wall!") producen colisión en POST. | El server devuelve 409 Conflict. El cliente debe modificar el título antes de reintentar. |
| La búsqueda con `JSON.stringify` en todos los campos puede dar falsos positivos (buscar "1982" coincide con el campo `anio`). | Aceptable para el alcance del proyecto. Si se vuelve un problema, se restringe la búsqueda a campos de texto en una futura spec. |
| `node:sqlite` (DatabaseSync) es API experimental en Node 22. | Se usa tal cual lo muestran las slides del curso. Si cambia la API, el ajuste es localizado en `data/albumes.js`. |

## What is **not** in this spec

- Autenticación o autorización (API abierta).
- Paginación de resultados.
- Subida de imágenes vía API (se asume que ya están en `public/imagenes/`).
- Frontend o cliente consumidor.
- Tests automatizados.
- Despliegue, Docker o CI/CD.
- Relaciones normalizadas en BD (géneros como tabla separada, artistas como tabla separada).
- Versionado de la API (`/v1/albumes`).

Cada uno de esos, si se necesita, va en su propia spec.
