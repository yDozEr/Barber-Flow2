import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth } from "../middlewares/requireAuth";
import {
  appointmentCreateSchema,
  appointmentQuerySchema,
  appointmentUpdateSchema
} from "../validators/appointments";

const router = Router();

// Multi-tenant guard: all queries below filter by barberShopId from req.auth.

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const data = appointmentCreateSchema.parse(req.body);
    const { barberShopId } = req.auth!;

    const client = await prisma.client.findFirst({
      where: { id: data.clientId, barberShopId }
    });

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    const appointment = await prisma.appointment.create({
      data: {
        barberShopId,
        clientId: data.clientId,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        serviceName: data.serviceName,
        priceCents: data.priceCents,
        notes: data.notes
      }
    });

    return res.status(201).json(appointment);
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const query = appointmentQuerySchema.parse(req.query);
    const { barberShopId } = req.auth!;

    const where = {
      barberShopId,
      ...(query.from
        ? {
            startsAt: {
              gte: new Date(query.from)
            }
          }
        : {}),
      ...(query.to
        ? {
            endsAt: {
              lte: new Date(query.to)
            }
          }
        : {})
    };

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: { startsAt: "asc" }
    });

    return res.json(appointments);
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const data = appointmentUpdateSchema.parse(req.body);
    const { barberShopId } = req.auth!;

    const existing = await prisma.appointment.findFirst({
      where: { id: req.params.id, barberShopId }
    });

    if (!existing) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const appointment = await prisma.appointment.update({
      where: { id: existing.id },
      data: {
        ...data,
        ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}),
        ...(data.endsAt ? { endsAt: new Date(data.endsAt) } : {})
      }
    });

    return res.json(appointment);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { barberShopId } = req.auth!;

    const existing = await prisma.appointment.findFirst({
      where: { id: req.params.id, barberShopId }
    });

    if (!existing) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    await prisma.appointment.delete({ where: { id: existing.id } });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;
