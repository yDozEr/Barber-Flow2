import { Router } from "express";
import rateLimit from "express-rate-limit";
import prisma from "../lib/prisma";
import { comparePassword, hashPassword } from "../lib/hash";
import { signToken } from "../lib/jwt";
import { loginSchema, registerSchema } from "../validators/auth";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false
});

router.post("/register", authLimiter, async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const passwordHash = await hashPassword(data.password);

    const barberShop = data.barberShopId
      ? await prisma.barberShop.findUnique({ where: { id: data.barberShopId } })
      : await prisma.barberShop.create({
          data: {
            name: data.barberShopName
          }
        });

    if (!barberShop) {
      return res.status(404).json({ message: "Barber shop not found" });
    }

    const user = await prisma.user.create({
      data: {
        barberShopId: barberShop.id,
        email: data.email,
        name: data.name,
        passwordHash,
        role: "OWNER"
      }
    });

    const token = signToken({ userId: user.id, barberShopId: barberShop.id });

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        barberShopId: user.barberShopId
      }
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await comparePassword(data.password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken({ userId: user.id, barberShopId: user.barberShopId });

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        barberShopId: user.barberShopId
      }
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const { userId } = req.auth!;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      barberShopId: user.barberShopId
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
