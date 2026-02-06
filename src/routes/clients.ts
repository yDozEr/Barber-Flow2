import { Router } from "express";
import prisma from "../lib/prisma";
import { requireAuth } from "../middlewares/requireAuth";
import { clientCreateSchema, clientUpdateSchema } from "../validators/clients";

const router = Router();

// Multi-tenant guard: all queries below filter by barberShopId from req.auth.

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const data = clientCreateSchema.parse(req.body);
    const { barberShopId } = req.auth!;

    const client = await prisma.client.create({
      data: {
        barberShopId,
        name: data.name,
        phone: data.phone
      }
    });

    return res.status(201).json(client);
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { barberShopId } = req.auth!;
    const clients = await prisma.client.findMany({
      where: { barberShopId },
      orderBy: { createdAt: "desc" }
    });

    return res.json(clients);
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { barberShopId } = req.auth!;
    const client = await prisma.client.findFirst({
      where: { id: req.params.id, barberShopId }
    });

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    return res.json(client);
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const data = clientUpdateSchema.parse(req.body);
    const { barberShopId } = req.auth!;

    const existing = await prisma.client.findFirst({
      where: { id: req.params.id, barberShopId }
    });

    if (!existing) {
      return res.status(404).json({ message: "Client not found" });
    }

    const client = await prisma.client.update({
      where: { id: existing.id },
      data
    });

    return res.json(client);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { barberShopId } = req.auth!;

    const existing = await prisma.client.findFirst({
      where: { id: req.params.id, barberShopId }
    });

    if (!existing) {
      return res.status(404).json({ message: "Client not found" });
    }

    await prisma.client.delete({ where: { id: existing.id } });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;
