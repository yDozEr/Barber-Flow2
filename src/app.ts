import express from "express";
import morgan from "morgan";
import authRoutes from "./routes/auth";
import clientRoutes from "./routes/clients";
import appointmentRoutes from "./routes/appointments";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/clients", clientRoutes);
app.use("/appointments", appointmentRoutes);

app.use(errorHandler);

export default app;
