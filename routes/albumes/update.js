import * as repo from "../../data/albumes.js";
import { albumUpdateSchema } from "./schemas/album.schema.js";

export function update(req, res) {
  const existing = repo.getBySlug(req.params.slug);
  if (!existing) {
    return res.status(404).json({ error: "Album no encontrado" });
  }

  const validation = albumUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.issues.map((i) => i.message) });
  }

  const updated = repo.update(req.params.slug, validation.data);
  if (!updated) {
    return res.status(404).json({ error: "Album no encontrado" });
  }

  const album = repo.getBySlug(req.params.slug);
  res.json(album);
}