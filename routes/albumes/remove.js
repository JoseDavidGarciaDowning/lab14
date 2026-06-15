import * as repo from "../../data/albumes.js";

export function remove(req, res) {
  const deleted = repo.remove(req.params.slug);
  if (!deleted) {
    return res.status(404).json({ error: "Album no encontrado" });
  }
  res.status(204).end();
}