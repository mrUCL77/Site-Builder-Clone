import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword, generateToken } from "../lib/auth";
import { requireAuth, AuthRequest } from "../middlewares/auth";

const router = Router();

function formatUser(u: any) {
  return {
    id: u.id,
    username: u.username,
    role: u.role,
    discordUsername: u.discordUsername,
    discordUserId: u.discordUserId,
    createdAt: u.createdAt.toISOString(),
  };
}

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) { res.status(400).json({ error: "اسم المستخدم وكلمة المرور مطلوبان" }); return; }
  const users = await db.select().from(usersTable).where(eq(usersTable.username, username));
  const user = users[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غلط" }); return;
  }
  const token = generateToken(user.id, user.username, user.role);
  res.json({ user: formatUser(user), token });
});

router.post("/register", async (req, res) => {
  const { username, password, discordUsername, discordUserId } = req.body;
  if (!username || !password) { res.status(400).json({ error: "اسم المستخدم وكلمة المرور مطلوبان" }); return; }
  if (username.length < 3) { res.status(400).json({ error: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل" }); return; }
  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (existing.length > 0) { res.status(400).json({ error: "اسم المستخدم موجود بالفعل" }); return; }

  const [inserted] = await db.insert(usersTable).values({
    username,
    passwordHash: hashPassword(password),
    role: "customer",
    discordUsername: discordUsername || null,
    discordUserId: discordUserId || null,
  }).returning();

  const token = generateToken(inserted.id, inserted.username, inserted.role);
  res.status(201).json({ user: formatUser(inserted), token });
});

router.post("/logout", (req, res) => {
  res.json({ message: "تم تسجيل الخروج بنجاح" });
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!users[0]) { res.status(401).json({ error: "المستخدم غير موجود" }); return; }
  res.json(formatUser(users[0]));
});

export default router;
