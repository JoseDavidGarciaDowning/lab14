# Referencias

## Tecnologías

- **Express** — Framework web para Node.js. Documentación: https://expressjs.com/
- **Zod** — Librería de validación de esquemas para TypeScript/JavaScript. Documentación: https://zod.dev/
- **node:sqlite** — Módulo nativo de Node.js para SQLite (DatabaseSync). Documentación: https://nodejs.org/api/sqlite.html
- **dotenv** — Carga de variables de entorno desde archivo `.env`. Documentación: https://github.com/motdotla/dotenv

## Patrones y conceptos

- **Patrón repositorio** — Separación de la lógica de acceso a datos (`data/albumes.js`) de los controladores (`routes/albumes/`).
- **Validación con esquemas** — Uso de Zod para validar el body en POST/PUT y los params en rutas dinámicas.
- **Slug generation** — Normalización de strings para URLs amigables: lowercase, eliminación de acentos con NFD, reemplazo de espacios por guiones.
- **ESM** — Módulos ECMAScript (`import`/`export`) en lugar de CommonJS (`require`).

## Slides del curso

- Introducción a Express y rutas REST
- SQLite con `node:sqlite` (DatabaseSync)
- Validación con Zod
- Archivos estáticos con `express.static()`
- Búsqueda con `LIKE` en todos los campos