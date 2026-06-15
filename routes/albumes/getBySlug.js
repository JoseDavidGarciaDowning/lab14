import * as repo from "../../data/albumes.js";

export function getBySlug(req, res) {
  const album = repo.getBySlug(req.params.slug);
  if (!album) {
    return res.status(404).json({ error: "Album no encontrado" });
  }
  res.json(album);
}