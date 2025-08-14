import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import playersRouter from "./routes/players";
import volunteersRouter from "./routes/volunteers";
import rolesRouter from "./routes/roles";
import drillsRouter from "./routes/drills";
import practicePlansRouter from "./routes/practicePlans";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => res.json({ ok: true }));

// Routers
app.use("/players", playersRouter);
app.use("/volunteers", volunteersRouter);
app.use("/roles", rolesRouter);
app.use("/drills", drillsRouter);
app.use("/practice-plans", practicePlansRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
