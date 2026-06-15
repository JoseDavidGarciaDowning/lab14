import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DB_PATH = join(__dirname, "discostore.db");
const SQL_PATH = join(__dirname, "CREATE.sql");
const JSON_PATH = join(__dirname, "albumes.json");

const sql = readFileSync(SQL_PATH, "utf-8");
const albumes = JSON.parse(readFileSync(JSON_PATH, "utf-8"));

const db = new DatabaseSync(DB_PATH);

db.exec(sql);

const insert = db.prepare(`
  INSERT INTO albumes (titulo, artista, genero, anio, sello, pistas, imagen, slug, resumen, descripcion)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const album of albumes) {
  insert.run(
    album.titulo,
    album.artista,
    album.genero,
    album.anio,
    album.sello,
    album.pistas,
    album.imagen,
    album.slug,
    album.resumen,
    album.descripcion
  );
}

const count = db.prepare("SELECT COUNT(*) as total FROM albumes").get();
console.log(`BD creada y poblada con ${count.total} albumes.`);

db.close();