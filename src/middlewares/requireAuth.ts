import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../lib/jwt";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const payload = verifyToken(token);
    req.auth = { userId: payload.userId, barberShopId: payload.barberShopId };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
