import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();
const router = Router();

const planSchema = z.object({
  title: z.string().min(1),
  date: z.string().transform((s) => new Date(s)),
  drills: z
    .array(z.object({ drillId: z.number().int(), order: z.number().int().min(0) }))
    .default([]),
});

router.get("/", async (_req: Request, res: Response) => {
  const rows = await prisma.practicePlan.findMany({
    orderBy: { date: "desc" },
    include: { drills: { include: { drill: true }, orderBy: { order: "asc" } } },
  });
  res.json(rows);
});

router.post("/", async (req: Request, res: Response) => {
  const parsed = planSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const created = await prisma.practicePlan.create({
    data: {
      title: parsed.data.title,
      date: parsed.data.date,
      drills: { create: parsed.data.drills.map((d) => ({ drillId: d.drillId, order: d.order })) },
    },
    include: { drills: { include: { drill: true }, orderBy: { order: "asc" } } },
  });
  res.status(201).json(created);
});

router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const parsed = planSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const updated = await prisma.practicePlan.update({
    where: { id },
    data: {
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
      ...(parsed.data.date ? { date: parsed.data.date as Date } : {}),
      ...(parsed.data.drills
        ? {
            drills: {
              deleteMany: {},
              create: parsed.data.drills.map((d) => ({ drillId: d.drillId, order: d.order })),
            },
          }
        : {}),
    },
    include: { drills: { include: { drill: true }, orderBy: { order: "asc" } } },
  });
  res.json(updated);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await prisma.practicePlan.delete({ where: { id } });
  res.status(204).send();
});

export default router;
