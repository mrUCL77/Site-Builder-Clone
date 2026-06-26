import { Router } from "express";
import { db, ordersTable, servicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";

const router = Router();

function formatOrder(order: any, service: any) {
  return {
    id: order.id,
    userId: order.userId,
    serviceId: order.serviceId,
    service: {
      id: service.id,
      game: service.game,
      name: service.name,
      description: service.description,
      price: service.price,
      currency: service.currency,
      imageUrl: service.imageUrl,
      isActive: service.isActive,
    },
    status: order.status,
    currentRank: order.currentRank,
    targetRank: order.targetRank,
    gameUsername: order.gameUsername,
    notes: order.notes,
    totalPrice: order.totalPrice,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const orders = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id))
    .where(eq(ordersTable.userId, req.user!.userId));

  res.json(orders.map(row => formatOrder(row.orders, row.services)));
});

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { serviceId, currentRank, targetRank, gameUsername, notes } = req.body;
  if (!serviceId || !gameUsername) {
    res.status(400).json({ error: "معرف الخدمة واسم اللاعب مطلوبان" });
    return;
  }
  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, serviceId));
  const service = services[0];
  if (!service) {
    res.status(400).json({ error: "الخدمة غير موجودة" });
    return;
  }
  const inserted = await db.insert(ordersTable).values({
    userId: req.user!.userId,
    serviceId,
    status: "pending",
    currentRank: currentRank || null,
    targetRank: targetRank || null,
    gameUsername,
    notes: notes || null,
    totalPrice: service.price,
    updatedAt: new Date(),
  }).returning();

  res.status(201).json(formatOrder(inserted[0], service));
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "معرف غير صالح" });
    return;
  }
  const rows = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id))
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.userId)));

  const row = rows[0];
  if (!row) {
    res.status(404).json({ error: "الطلب غير موجود" });
    return;
  }
  res.json(formatOrder(row.orders, row.services));
});

export default router;
