import express from "express";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { getAll } from "./routes/albumes/getAll.js";
import { getBySlug } from "./routes/albumes/getBySlug.js";
import { getByGenero } from "./routes/albumes/getByGenero.js";
import { search } from "./routes/albumes/search.js";
import { create } from "./routes/albumes/create.js";
import { update } from "./routes/albumes/update.js";
import { remove } from "./routes/albumes/remove.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

app.use(express.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.json({
    nombre: "DiscoStore API",
    descripcion: "API REST para administrar un catalogo de albumes de musica",
    version: "1.0.0",
    endpoints: {
      raiz: "GET /",
      albumes: "GET /albumes, POST /albumes",
      album: "GET /album/:slug, PUT /album/:slug, DELETE /album/:slug",
      genero: "GET /genero/:genero",
      busqueda: "GET /search/:text"
    }
  });
});

app.get("/albumes", getAll);
app.post("/albumes", create);

app.get("/album/:slug", getBySlug);
app.put("/album/:slug", update);
app.delete("/album/:slug", remove);

app.get("/genero/:genero", getByGenero);
app.get("/search/:text", search);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

export { app };

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  app.listen(PORT, () => {
    console.log(`DiscoStore API corriendo en http://${HOST}:${PORT}`);
  });
}