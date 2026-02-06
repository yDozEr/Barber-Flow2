import { z } from "zod";

export const appointmentCreateSchema = z.object({
  clientId: z.string().min(1),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  serviceName: z.string().min(2).max(120),
  priceCents: z.number().int().min(0),
  notes: z.string().max(500).optional()
});

export const appointmentUpdateSchema = z.object({
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  serviceName: z.string().min(2).max(120).optional(),
  priceCents: z.number().int().min(0).optional(),
  notes: z.string().max(500).optional()
});

export const appointmentQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional()
});
