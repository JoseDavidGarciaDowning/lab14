import { z } from "zod";

export const generoSchema = z.object({
  genero: z.string().min(1, { error: "El genero es obligatorio" }),
});