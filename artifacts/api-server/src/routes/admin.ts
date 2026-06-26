import { Router } from "express";
import { db, ordersTable, servicesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin, AuthRequest } from "../middlewares/auth";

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

router.get("/orders", requireAdmin, async (req, res) => {
  const rows = await db
    .select()
    .from(ordersTable)
    .leftJoin(servicesTable, eq(ordersTable.serviceId, servicesTable.id));

  res.json(rows.map(row => formatOrder(row.orders, row.services)));
});

router.patch("/orders/:id/status", requireAdmin, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "معرف غير صالح" });
    return;
  }
  const { status } = req.body;
  const validStatuses = ["pending", "in_progress", "completed", "cancelled"];
  if (!status || !validStatuses.includes(status)) {
    res.status(400).json({ error: "حالة غير صالحة" });
    return;
  }

  const updated = await db
    .update(ordersTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(ordersTable.id, id))
    .returning();

  const order = updated[0];
  if (!order) {
    res.status(404).json({ error: "الطلب غير موجود" });
    return;
  }

  const services = await db.select().from(servicesTable).where(eq(servicesTable.id, order.serviceId));
  const service = services[0];

  res.json(formatOrder(order, service));
});

router.get("/users", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  res.json(users.map(u => ({
    id: u.id,
    username: u.username,
    role: u.role,
    discordUsername: u.discordUsername,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.get("/stats", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  const orders = await db.select().from(ordersTable);

  const totalUsers = users.length;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const activeOrders = orders.filter(o => o.status === "in_progress").length;
  const completedOrders = orders.filter(o => o.status === "completed").length;
  const totalRevenue = orders.filter(o => o.status === "completed").reduce((sum, o) => sum + o.totalPrice, 0);

  res.json({ totalUsers, totalOrders, pendingOrders, activeOrders, completedOrders, totalRevenue });
});

export default router;
