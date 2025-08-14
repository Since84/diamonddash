import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();
const router = Router();

const roleSchema = z.object({
  role: z.string().min(1),
  volunteerId: z.number().int().optional().nullable(),
  gameId: z.number().int().optional().nullable(),
  practiceId: z.number().int().optional().nullable(),
});

router.get("/", async (_req: Request, res: Response) => {
  const rows = await prisma.roleSignup.findMany({
    orderBy: { id: "desc" },
    include: { volunteer: true },
  });
  res.json(rows);
});

router.post("/", async (req: Request, res: Response) => {
  const parsed = roleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await prisma.roleSignup.create({ data: parsed.data });
  res.status(201).json(created);
});

router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = roleSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await prisma.roleSignup.update({ where: { id }, data: parsed.data });
  res.json(updated);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await prisma.roleSignup.delete({ where: { id } });
  res.status(204).send();
});

export default router;
