import { Router } from "express";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { getBotReply } from "../lib/chatbot";
import { notifyAdminNewChatMessage } from "../lib/discord-bot";

const router = Router();

async function getOrCreateConversation(userId: number) {
  const existing = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.userId, userId))
    .limit(1);

  if (existing[0]) return existing[0];

  const inserted = await db
    .insert(conversationsTable)
    .values({ userId, lastMessageAt: new Date() })
    .returning();

  return inserted[0];
}

router.get("/conversation", requireAuth, async (req: AuthRequest, res) => {
  const conv = await getOrCreateConversation(req.user!.userId);
  res.json({
    id: conv.id,
    userId: conv.userId,
    isResolved: conv.isResolved,
    lastMessageAt: conv.lastMessageAt.toISOString(),
    createdAt: conv.createdAt.toISOString(),
  });
});

router.get("/messages", requireAuth, async (req: AuthRequest, res) => {
  const conv = await getOrCreateConversation(req.user!.userId);
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conv.id))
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

router.post("/messages", requireAuth, async (req: AuthRequest, res) => {
  const { content } = req.body;
  if (!content?.trim()) {
    res.status(400).json({ error: "الرسالة مطلوبة" });
    return;
  }

  const conv = await getOrCreateConversation(req.user!.userId);

  // Save user message
  const [userMsg] = await db
    .insert(messagesTable)
    .values({
      conversationId: conv.id,
      senderId: req.user!.userId,
      content: content.trim(),
      isFromBot: false,
      isFromAdmin: false,
    })
    .returning();

  // Update conversation lastMessageAt
  await db
    .update(conversationsTable)
    .set({ lastMessageAt: new Date() })
    .where(eq(conversationsTable.id, conv.id));

  // Get bot reply
  const { text: botText } = getBotReply(content);

  const [botMsg] = await db
    .insert(messagesTable)
    .values({
      conversationId: conv.id,
      senderId: null,
      content: botText,
      isFromBot: true,
      isFromAdmin: false,
    })
    .returning();

  // Notify admin on Discord asynchronously
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  notifyAdminNewChatMessage({
    username: users[0]?.username || "مجهول",
    message: content.trim(),
    conversationId: conv.id,
  }).catch(() => {});

  res.status(201).json({
    userMessage: {
      id: userMsg.id,
      conversationId: userMsg.conversationId,
      senderId: userMsg.senderId,
      content: userMsg.content,
      isFromBot: userMsg.isFromBot,
      isFromAdmin: userMsg.isFromAdmin,
      createdAt: userMsg.createdAt.toISOString(),
    },
    botReply: {
      id: botMsg.id,
      conversationId: botMsg.conversationId,
      senderId: botMsg.senderId,
      content: botMsg.content,
      isFromBot: botMsg.isFromBot,
      isFromAdmin: botMsg.isFromAdmin,
      createdAt: botMsg.createdAt.toISOString(),
    },
  });
});

export default router;
