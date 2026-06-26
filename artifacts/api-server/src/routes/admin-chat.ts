import { Router } from "express";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAdmin, AuthRequest } from "../middlewares/auth";
import { sendDM } from "../lib/discord-bot";

const router = Router();

router.get("/conversations", requireAdmin, async (req, res) => {
  const convs = await db
    .select({
      id: conversationsTable.id,
      userId: conversationsTable.userId,
      username: usersTable.username,
      isResolved: conversationsTable.isResolved,
      lastMessageAt: conversationsTable.lastMessageAt,
      createdAt: conversationsTable.createdAt,
    })
    .from(conversationsTable)
    .leftJoin(usersTable, eq(conversationsTable.userId, usersTable.id))
    .orderBy(desc(conversationsTable.lastMessageAt));

  // Get last message for each
  const result = await Promise.all(
    convs.map(async (conv) => {
      const msgs = await db
        .select()
        .from(messagesTable)
        .where(eq(messagesTable.conversationId, conv.id))
        .orderBy(desc(messagesTable.createdAt))
        .limit(1);

      return {
        id: conv.id,
        userId: conv.userId,
        username: conv.username || "مجهول",
        isResolved: conv.isResolved,
        lastMessageAt: conv.lastMessageAt.toISOString(),
        lastMessage: msgs[0]?.content || null,
        unreadCount: 0,
        createdAt: conv.createdAt.toISOString(),
      };
    })
  );

  res.json(result);
});

router.get("/conversations/:id/messages", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, id))
    .orderBy(messagesTable.createdAt);

  res.json(msgs.map((m) => ({
    id: m.id,
    conversationId: m.conversationId,
    senderId: m.senderId,
    content: m.content,
    isFromBot: m.isFromBot,
    isFromAdmin: m.isFromAdmin,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/conversations/:id/reply", requireAdmin, async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { content } = req.body;
  if (!content?.trim()) {
    res.status(400).json({ error: "الرسالة مطلوبة" });
    return;
  }

  const [msg] = await db
    .insert(messagesTable)
    .values({
      conversationId: id,
      senderId: req.user!.userId,
      content: content.trim(),
      isFromBot: false,
      isFromAdmin: true,
    })
    .returning();

  await db
    .update(conversationsTable)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversationsTable.id, id));

  // Try to DM the customer on Discord
  const convs = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
  if (convs[0]) {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, convs[0].userId));
    const user = users[0];
    if (user?.discordUserId) {
      sendDM(user.discordUserId, `💬 **رد من فريق THUNDER LVL:**\n${content.trim()}`).catch(() => {});
    }
  }

  res.status(201).json({
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    content: msg.content,
    isFromBot: msg.isFromBot,
    isFromAdmin: msg.isFromAdmin,
    createdAt: msg.createdAt.toISOString(),
  });
});

router.patch("/conversations/:id/resolve", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  await db
    .update(conversationsTable)
    .set({ isResolved: true })
    .where(eq(conversationsTable.id, id));
  res.json({ message: "تم إغلاق المحادثة" });
});

export default router;
