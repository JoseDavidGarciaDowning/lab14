import { z } from "zod";

export const searchSchema = z.object({
  text: z.string().min(1, { error: "El texto de busqueda es obligatorio" }),
});