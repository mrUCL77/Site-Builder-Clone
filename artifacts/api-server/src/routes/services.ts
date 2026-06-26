import { Router } from "express";
import { db, servicesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const services = await db.select().from(servicesTable).where(eq(servicesTable.isActive, true));
  res.json(services.map(s => ({
    id: s.id,
    game: s.game,
    name: s.name,
    description: s.description,
    price: s.price,
    currency: s.currency,
    imageUrl: s.imageUrl,
    isActive: s.isActive,
  })));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "معرف غير صالح" });
    return;
  }
  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, id));
  const service = services[0];
  if (!service) {
    res.status(404).json({ error: "الخدمة غير موجودة" });
    return;
  }
  res.json({
    id: service.id,
    game: service.game,
    name: service.name,
    description: service.description,
    price: service.price,
    currency: service.currency,
    imageUrl: service.imageUrl,
    isActive: service.isActive,
  });
});

export default router;
