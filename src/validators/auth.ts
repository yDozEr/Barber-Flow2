import { z } from "zod";

export const registerSchema = z.object({
  barberShopName: z.string().min(2).max(120),
  barberShopId: z.string().min(1).optional(),
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(128)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(128)
});
