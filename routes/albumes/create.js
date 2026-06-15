import * as repo from "../../data/albumes.js";
import { albumCreateSchema } from "./schemas/album.schema.js";

function generateSlug(titulo) {
  return titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export { generateSlug };

export function create(req, res) {
  const validation = albumCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.issues.map((i) => i.message) });
  }

  const slug = generateSlug(req.body.titulo);

  const existing = repo.getBySlug(slug);
  if (existing) {
    return res.status(409).json({ error: `Ya existe un album con el slug "${slug}"` });
  }

  const album = { ...validation.data, slug };
  const id = repo.create(album);

  res.status(201).header("Location", `/album/${slug}`).json({ slug });
}