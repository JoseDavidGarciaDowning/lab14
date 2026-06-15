import { DatabaseSync } from "node:sqlite";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, "discostore.db");

const db = new DatabaseSync(DB_PATH);

db.prepare = db.prepare.bind(db);

const stmtGetAll = db.prepare("SELECT slug FROM albumes");
const stmtGetBySlug = db.prepare("SELECT * FROM albumes WHERE slug = ?");
const stmtGetByGenero = db.prepare("SELECT slug FROM albumes WHERE genero = ?");
const stmtInsert = db.prepare(
  "INSERT INTO albumes (titulo, artista, genero, anio, sello, pistas, imagen, slug, resumen, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
);
const stmtUpdate = db.prepare(
  "UPDATE albumes SET titulo = COALESCE(?, titulo), artista = COALESCE(?, artista), genero = COALESCE(?, genero), anio = COALESCE(?, anio), sello = COALESCE(?, sello), pistas = COALESCE(?, pistas), imagen = COALESCE(?, imagen), resumen = COALESCE(?, resumen), descripcion = COALESCE(?, descripcion) WHERE slug = ?"
);
const stmtDelete = db.prepare("DELETE FROM albumes WHERE slug = ?");

export function getAll() {
  return stmtGetAll.all().map((row) => row.slug);
}

export function getBySlug(slug) {
  return stmtGetBySlug.get(slug) || null;
}

export function getByGenero(genero) {
  return stmtGetByGenero.all(genero).map((row) => row.slug);
}

export function search(text) {
  const like = `%${text}%`;
  const stmt = db.prepare(
    "SELECT slug FROM albumes WHERE titulo LIKE ? OR artista LIKE ? OR genero LIKE ? OR sello LIKE ? OR resumen LIKE ? OR descripcion LIKE ? OR CAST(anio AS TEXT) LIKE ? OR CAST(pistas AS TEXT) LIKE ?"
  );
  return stmt.all(like, like, like, like, like, like, like, like).map((row) => row.slug);
}

export function create(album) {
  const info = stmtInsert.run(
    album.titulo,
    album.artista,
    album.genero,
    album.anio,
    album.sello,
    album.pistas,
    album.imagen || null,
    album.slug,
    album.resumen || null,
    album.descripcion || null
  );
  return info.lastInsertRowid;
}

export function update(slug, campos) {
  const result = stmtUpdate.run(
    campos.titulo ?? null,
    campos.artista ?? null,
    campos.genero ?? null,
    campos.anio ?? null,
    campos.sello ?? null,
    campos.pistas ?? null,
    campos.imagen ?? null,
    campos.resumen ?? null,
    campos.descripcion ?? null,
    slug
  );
  return result.changes > 0;
}

export function remove(slug) {
  const result = stmtDelete.run(slug);
  return result.changes > 0;
}