import * as repo from "../../data/albumes.js";

export function getAll(req, res) {
  const slugs = repo.getAll();
  res.json(slugs);
}