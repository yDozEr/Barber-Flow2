import { z } from "zod";

export const clientCreateSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(30).optional()
});

export const clientUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  phone: z.string().min(6).max(30).optional()
});
