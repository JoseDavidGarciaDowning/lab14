import * as repo from "../../data/albumes.js";
import { searchSchema } from "./schemas/search.schema.js";

export function search(req, res) {
  const validation = searchSchema.safeParse({ text: req.params.text });
  if (!validation.success) {
    return res.status(400).json({ error: validation.error.issues.map((i) => i.message) });
  }
  const slugs = repo.search(req.params.text);
  res.json(slugs);
}