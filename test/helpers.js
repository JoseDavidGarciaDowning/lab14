import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const DB_PATH = join(DATA_DIR, "discostore.db");
const SQL_PATH = join(DATA_DIR, "CREATE.sql");
const JSON_PATH = join(DATA_DIR, "albumes.json");

const createSql = readFileSync(SQL_PATH, "utf-8").replace(
  "CREATE TABLE",
  "CREATE TABLE IF NOT EXISTS"
);
const seed = JSON.parse(readFileSync(JSON_PATH, "utf-8"));

const insertSql =
  "INSERT INTO albumes (titulo, artista, genero, anio, sello, pistas, imagen, slug, resumen, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

export function reseedDb() {
  const db = new DatabaseSync(DB_PATH);
  db.exec(createSql);
  db.exec("DELETE FROM albumes");
  const insert = db.prepare(insertSql);
  for (const a of seed) {
    insert.run(
      a.titulo,
      a.artista,
      a.genero,
      a.anio,
      a.sello,
      a.pistas,
      a.imagen ?? null,
      a.slug,
      a.resumen ?? null,
      a.descripcion ?? null
    );
  }
  db.close();
}
