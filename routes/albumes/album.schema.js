import { z } from "zod";

export const albumCreateSchema = z.object({
  titulo: z.string().min(1, { error: "El titulo es obligatorio" }),
  artista: z.string().min(1, { error: "El artista es obligatorio" }),
  genero: z.string().min(1, { error: "El genero es obligatorio" }),
  anio: z.number().int().positive({ error: "El anio debe ser un entero positivo" }),
  sello: z.string().min(1, { error: "El sello es obligatorio" }),
  pistas: z.number().int().positive({ error: "Las pistas deben ser un entero positivo" }),
  imagen: z.string().optional(),
  resumen: z.string().optional(),
  descripcion: z.string().optional(),
});

export const albumUpdateSchema = z.object({
  titulo: z.string().min(1).optional(),
  artista: z.string().min(1).optional(),
  genero: z.string().min(1).optional(),
  anio: z.number().int().positive().optional(),
  sello: z.string().min(1).optional(),
  pistas: z.number().int().positive().optional(),
  imagen: z.string().optional(),
  resumen: z.string().optional(),
  descripcion: z.string().optional(),
});