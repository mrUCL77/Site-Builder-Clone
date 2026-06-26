import { Router } from "express";
import { db, ordersTable, servicesTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { notifyNewOrder } from "../lib/discord-bot";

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
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    paymentProof: order.paymentProof,
    accountDetails: order.accountDetails,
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
  const rows = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id))
    .where(eq(ordersTable.userId, req.user!.userId));

  res.json(rows.map((row) => formatOrder(row.orders, row.services)));
});

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { serviceId, currentRank, targetRank, gameUsername, notes, paymentMethod } = req.body;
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

  const [inserted] = await db
    .insert(ordersTable)
    .values({
      userId: req.user!.userId,
      serviceId,
      status: "pending",
      paymentStatus: "unpaid",
      paymentMethod: paymentMethod || null,
      currentRank: currentRank || null,
      targetRank: targetRank || null,
      gameUsername,
      notes: notes || null,
      totalPrice: service.price,
      updatedAt: new Date(),
    })
    .returning();

  // Notify Discord
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  notifyNewOrder({
    orderId: inserted.id,
    username: users[0]?.username || "مجهول",
    discordUserId: users[0]?.discordUserId || null,
    serviceName: service.name,
    game: service.game,
    price: service.price,
    currency: service.currency,
  }).catch(() => {});

  res.status(201).json(formatOrder(inserted, service));
});

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "معرف غير صالح" }); return; }

  const rows = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id))
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.userId)));

  if (!rows[0]) { res.status(404).json({ error: "الطلب غير موجود" }); return; }
  res.json(formatOrder(rows[0].orders, rows[0].services));
});

router.post("/:id/payment", requireAuth, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "معرف غير صالح" }); return; }

  const { paymentMethod, paymentProof } = req.body;
  if (!paymentMethod || !paymentProof) {
    res.status(400).json({ error: "طريقة الدفع وإثبات الدفع مطلوبان" });
    return;
  }

  const orders = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.userId)));

  if (!orders[0]) { res.status(404).json({ error: "الطلب غير موجود" }); return; }

  const [updated] = await db
    .update(ordersTable)
    .set({ paymentMethod, paymentProof, paymentStatus: "pending_verification", updatedAt: new Date() })
    .where(eq(ordersTable.id, id))
    .returning();

  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, updated.serviceId));
  res.json(formatOrder(updated, services[0]));
});

export default router;
