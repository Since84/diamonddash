import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();
const router = Router();

const playerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  number: z.number().int().min(0).max(999).optional(),
  positions: z.array(z.string()).default([]),
  throws: z.string().optional(),
  bats: z.string().optional(),
});

router.get("/", async (_req: Request, res: Response) => {
  const players = await prisma.player.findMany({
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const mapped = players.map((p: any) => ({
    ...p,
    positions: (p.positionsCsv || "").split(",").filter(Boolean),
  }));
  res.json(mapped);
});

router.post("/", async (req: Request, res: Response) => {
  const parsed = playerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await prisma.player.create({
    data: { ...parsed.data, positionsCsv: parsed.data.positions.join(",") },
  });
  res.status(201).json(created);
});

router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = playerSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await prisma.player.update({
    where: { id },
    data: { ...parsed.data, positionsCsv: parsed.data.positions?.join(",") },
  });
  res.json(updated);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await prisma.player.delete({ where: { id } });
  res.status(204).send();
});

export default router;
