import * as repo from "../../data/albumes.js";
import { generoSchema } from "./schemas/genero.schema.js";

export function getByGenero(req, res) {
  const validation = generoSchema.safeParse({ genero: req.params.genero });
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.issues.map((i) => i.message) });
  }
  const slugs = repo.getByGenero(req.params.genero);
  res.json(slugs);
}