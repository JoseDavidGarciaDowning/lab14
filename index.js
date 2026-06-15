import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

app.get("/", (req, res) => {
  res.json({
    nombre: "DiscoStore API",
    descripcion: "API REST para administrar un catálogo de álbumes de música",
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

app.listen(PORT, () => {
  console.log(`DiscoStore API corriendo en http://${HOST}:${PORT}`);
});
