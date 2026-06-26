import { Router } from "express";
import { db, ordersTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/stats", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user!.userId;

  const allOrders = await db.select().from(ordersTable).where(eq(ordersTable.userId, userId));

  const totalOrders = allOrders.length;
  const activeOrders = allOrders.filter(o => o.status === "in_progress").length;
  const completedOrders = allOrders.filter(o => o.status === "completed").length;
  const totalSpent = allOrders.filter(o => o.status !== "cancelled").reduce((sum, o) => sum + o.totalPrice, 0);

  res.json({ totalOrders, activeOrders, completedOrders, totalSpent });
});

export default router;
