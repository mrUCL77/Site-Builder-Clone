import { Router } from "express";
import { db, ordersTable, servicesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin, AuthRequest } from "../middlewares/auth";
import { notifyOrderStatus, notifyPaymentConfirmed } from "../lib/discord-bot";

const router = Router();

function formatOrder(order: any, service: any) {
  return {
    id: order.id,
    userId: order.userId,
    serviceId: order.serviceId,
    service: {
      id: service?.id,
      game: service?.game,
      name: service?.name,
      description: service?.description,
      price: service?.price,
      currency: service?.currency,
      imageUrl: service?.imageUrl,
      isActive: service?.isActive,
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

router.get("/orders", requireAdmin, async (req, res) => {
  const rows = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id));
  res.json(rows.map((r) => formatOrder(r.orders, r.services)));
});

router.patch("/orders/:id/status", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, accountDetails } = req.body;
  const validStatuses = ["pending", "in_progress", "completed", "cancelled"];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ error: "حالة غير صالحة" }); return;
  }

  const updateData: any = { status, updatedAt: new Date() };
  if (accountDetails !== undefined) updateData.accountDetails = accountDetails;
  if (status === "completed" && accountDetails) updateData.paymentStatus = "paid";

  const [updated] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "الطلب غير موجود" }); return; }

  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, updated.serviceId));
  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId));
  const user = users[0];

  notifyOrderStatus({
    orderId: id,
    discordUserId: user?.discordUserId || null,
    newStatus: status,
    accountDetails: accountDetails || updated.accountDetails,
  }).catch(() => {});

  res.json(formatOrder(updated, services[0]));
});

router.patch("/orders/:id/payment-confirm", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const { accountDetails } = req.body;

  const updateData: any = { paymentStatus: "paid", status: "in_progress", updatedAt: new Date() };
  if (accountDetails) updateData.accountDetails = accountDetails;

  const [updated] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "الطلب غير موجود" }); return; }

  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, updated.serviceId));
  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId));
  const user = users[0];

  notifyPaymentConfirmed({
    orderId: id,
    discordUserId: user?.discordUserId || null,
    username: user?.username || "مجهول",
  }).catch(() => {});

  res.json(formatOrder(updated, services[0]));
});

router.get("/users", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  res.json(users.map((u) => ({
    id: u.id, username: u.username, role: u.role,
    discordUsername: u.discordUsername, discordUserId: u.discordUserId,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.get("/stats", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  const orders = await db.select().from(ordersTable);

  res.json({
    totalUsers: users.length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    activeOrders: orders.filter((o) => o.status === "in_progress").length,
    completedOrders: orders.filter((o) => o.status === "completed").length,
    totalRevenue: orders.filter((o) => o.status === "completed").reduce((s, o) => s + o.totalPrice, 0),
    pendingPayments: orders.filter((o) => o.paymentStatus === "pending_verification").length,
  });
});

export default router;
