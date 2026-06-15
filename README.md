# DiscoStore API

API REST para administrar un catálogo de álbumes de música, construida con Express, SQLite y Zod.

## Requisitos

- Node.js 22+ (para `node:sqlite`)
- pnpm

## Instalación

```bash
pnpm install
```

## Poblar la base de datos

Antes de iniciar el servidor, crear y poblar la base de datos:

```bash
node data/createdb.js
```

Esto crea `data/discostore.db` con 8 álbumes iniciales desde `data/albumes.json`.

## Ejecutar el servidor

Modo desarrollo (con nodemon):

```bash
pnpm dev
```

Modo producción:

```bash
pnpm start
```

El servidor usa las variables de entorno de `.env` (`PORT` y `HOST`). Por defecto escucha en `http://localhost:3000`.

## Endpoints

| Método | Ruta | Descripción | Código |
|--------|------|-------------|--------|
| GET | `/` | Información de la API | 200 |
| GET | `/albumes` | Lista de slugs de todos los álbumes | 200 |
| POST | `/albumes` | Crear un álbum nuevo | 201, 400, 409 |
| GET | `/album/:slug` | Detalle de un álbum por slug | 200, 404 |
| PUT | `/album/:slug` | Actualización parcial de un álbum | 200, 400, 404 |
| DELETE | `/album/:slug` | Eliminar un álbum | 204, 404 |
| GET | `/genero/:genero` | Slugs de álbumes filtrados por género | 200 |
| GET | `/search/:text` | Búsqueda en todos los campos | 200 |

## Ejemplos

**Crear un álbum:**

```bash
curl -X POST http://localhost:3000/albumes \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Thriller","artista":"Michael Jackson","genero":"Pop","anio":1982,"sello":"Epic","pistas":9}'
```

Respuesta (201): Header `Location: /album/thriller`, body `{"slug":"thriller"}`

**Actualizar parcialmente:**

```bash
curl -X PUT http://localhost:3000/album/thriller \
  -H "Content-Type: application/json" \
  -d '{"pistas":10}'
```

**Eliminar:**

```bash
curl -X DELETE http://localhost:3000/album/thriller
```

Respuesta: 204 sin cuerpo.

## Archivos estáticos

Las imágenes de álbumes se sirven desde `public/imagenes/`. Por ejemplo, `public/imagenes/thriller.avif` se accede en `http://localhost:3000/imagenes/thriller.avif`.

## Estructura del proyecto

```
data/
  albumes.js        # Capa repositorio (CRUD sobre SQLite)
  albumes.json      # Datos iniciales (8 álbumes)
  createdb.js       # Script para crear y poblar la BD
  CREATE.sql        # DDL de la tabla albumes
  discostore.db     # Base de datos SQLite (generada, no versionada)
routes/
  albumes/
    schemas/
      album.schema.js   # Esquemas Zod para creación y actualización
      genero.schema.js  # Esquema Zod para params de género
      search.schema.js  # Esquema Zod para params de búsqueda
    getAll.js            # GET /albumes
    getBySlug.js         # GET /album/:slug
    getByGenero.js       # GET /genero/:genero
    search.js            # GET /search/:text
    create.js            # POST /albumes
    update.js            # PUT /album/:slug
    remove.js            # DELETE /album/:slug
public/
  imagenes/             # Imágenes estáticas de álbumes
index.js                # Servidor Express y registro de rutas
.env                    # Variables de entorno (PORT, HOST)
```

## Generación de slugs

El slug se genera automáticamente a partir del título del álbum:

- Se convierte a minúsculas
- Se eliminan acentos (NFD)
- Se eliminan caracteres especiales
- Los espacios se reemplazan por guiones

Ejemplo: `"The Dark Side of the Moon"` → `"the-dark-side-of-the-moon"`

Si dos títulos generan el mismo slug, el segundo POST devuelve **409 Conflict**.