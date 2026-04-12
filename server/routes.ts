import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import bcrypt from "bcryptjs";
import {
  notifyNewRegistration,
  notifyApproval,
  answerCallback,
  editMessageReplyMarkup,
  setWebhook,
} from "./telegram";

// ── Simple in-memory Rate Limiter ─────────────────────────────
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const entry = rateLimitStore.get(key);
    if (!entry || now > entry.resetAt) {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count++;
    if (entry.count > maxRequests) {
      return res.status(429).json({ message: "طلبات كثيرة، حاول لاحقاً." });
    }
    next();
  };
}
setInterval(() => {
  const now = Date.now();
  rateLimitStore.forEach((v, k) => { if (now > v.resetAt) rateLimitStore.delete(k); });
}, 600_000);

// ── Admin auth middleware ──────────────────────────────────────
async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const userId = parseInt(req.headers["x-user-id"] as string);
  if (!userId || isNaN(userId)) return res.status(401).json({ message: "غير مصرح" });
  const isAdmin = await storage.isUserAdmin(userId);
  if (!isAdmin) return res.status(403).json({ message: "غير مصرح لك" });
  next();
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // ── Security headers ────────────────────────────────────────
  app.use("/api", (_, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });

  // ── AUTH ────────────────────────────────────────────────────
  app.post("/api/register", rateLimit(5, 60_000), async (req, res) => {
    try {
      const { username, email, password } = z.object({
        username: z.string().min(2).max(30),
        email: z.string().email(),
        password: z.string().min(4),
      }).parse(req.body);

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) return res.status(409).json({ message: "البريد مستخدم بالفعل" });

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) return res.status(409).json({ message: "الاسم مستخدم بالفعل" });

      const hashed = await bcrypt.hash(password, 10);

      // First user is automatically admin and approved
      const allUsers = await storage.getAllUsers();
      const isFirstUser = allUsers.length === 0;

      const user = await storage.createUser({
        username,
        email,
        password: hashed,
        status: isFirstUser ? "approved" : "pending",
        isAdmin: isFirstUser,
      });

      if (!isFirstUser) {
        // Notify admin via Telegram
        notifyNewRegistration(user.id, username, email).catch(console.error);
      }

      if (isFirstUser) {
        res.status(201).json({ id: user.id, username: user.username, email: user.email, isAdmin: true, status: "approved" });
      } else {
        res.status(201).json({ pending: true, message: "✅ تم إرسال طلبك! انتظر موافقة المشرف." });
      }
    } catch (e: any) {
      if (e.issues) return res.status(400).json({ message: e.issues[0]?.message || "بيانات غير صحيحة" });
      res.status(500).json({ message: String(e) });
    }
  });

  app.post("/api/login", rateLimit(10, 60_000), async (req, res) => {
    try {
      const { email, password } = z.object({
        email: z.string().email(),
        password: z.string(),
      }).parse(req.body);

      const user = await storage.getUserByEmail(email);
      if (!user) return res.status(401).json({ message: "البريد أو كلمة السر غير صحيحة" });

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).json({ message: "البريد أو كلمة السر غير صحيحة" });

      if (user.status === "pending") {
        return res.status(403).json({ pending: true, message: "⏳ حسابك لا يزال في انتظار موافقة المشرف." });
      }
      if (user.status === "rejected") {
        return res.status(403).json({ rejected: true, message: "❌ تم رفض طلبك من قبل المشرف." });
      }

      res.json({
        success: true,
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin ?? false,
      });
    } catch {
      res.status(400).json({ message: "بيانات غير صحيحة" });
    }
  });

  // ── TELEGRAM WEBHOOK ─────────────────────────────────────────
  app.post("/api/telegram/webhook", async (req, res) => {
    res.sendStatus(200); // Respond immediately
    const update = req.body;

    if (update.callback_query) {
      const cb = update.callback_query;
      const data: string = cb.data || "";
      const [action, idStr] = data.split("_");
      const userId = parseInt(idStr);

      if ((action === "approve" || action === "reject") && !isNaN(userId)) {
        const user = await storage.getUserById(userId);
        if (!user) {
          await answerCallback(cb.id, "المستخدم غير موجود");
          return;
        }

        const newStatus = action === "approve" ? "approved" : "rejected";
        await storage.updateUserStatus(userId, newStatus);

        const statusText = action === "approve" ? "✅ تمت الموافقة" : "❌ تم الرفض";
        await answerCallback(cb.id, `${statusText} على حساب ${user.username}`);

        await editMessageReplyMarkup(
          cb.message.chat.id,
          cb.message.message_id,
          `${statusText}\n\n👤 الاسم: *${user.username}*\n📧 الإيميل: \`${user.email}\`\n🆔 معرّف: \`${userId}\``
        );
      }
    }
  });

  // ── ADMIN ROUTES ─────────────────────────────────────────────
  app.get("/api/admin/users", requireAdmin, async (_req, res) => {
    const allUsers = await storage.getAllUsers();
    res.json(allUsers.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      status: u.status,
      isAdmin: u.isAdmin,
      createdAt: u.createdAt,
    })));
  });

  app.patch("/api/admin/users/:id/status", requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { status } = z.object({ status: z.enum(["approved", "rejected", "pending"]) }).parse(req.body);
    const user = await storage.updateUserStatus(id, status);
    if (!user) return res.status(404).json({ message: "المستخدم غير موجود" });
    notifyApproval(user.username, status === "approved").catch(console.error);
    res.json({ success: true, user });
  });

  app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
    const allUsers = await storage.getAllUsers();
    const notes = await storage.getNotes();
    const moments = await storage.getMoments();
    const messages = await storage.getMessages();
    const wishes = await storage.getWishes();
    res.json({
      users: {
        total: allUsers.length,
        pending: allUsers.filter(u => u.status === "pending").length,
        approved: allUsers.filter(u => u.status === "approved").length,
        rejected: allUsers.filter(u => u.status === "rejected").length,
      },
      notes: notes.length,
      moments: moments.length,
      messages: messages.length,
      wishes: wishes.length,
    });
  });

  // ── IMAGE UPLOAD ──────────────────────────────────────────────
  app.post("/api/upload", rateLimit(30, 60_000), (req, res) => {
    try {
      const { dataUrl } = z.object({ dataUrl: z.string().min(10) }).parse(req.body);
      if (!dataUrl.startsWith("data:image/")) {
        return res.status(400).json({ message: "Invalid image data" });
      }
      res.json({ url: dataUrl });
    } catch (e) {
      res.status(400).json({ message: "Bad request" });
    }
  });

  // ── NOTES ──────────────────────────────────────────────────────
  app.get("/api/notes", async (_req, res) => res.json(await storage.getNotes()));
  app.post("/api/notes", async (req, res) => {
    try { res.status(201).json(await storage.createNote(req.body)); }
    catch (e) { res.status(400).json({ message: String(e) }); }
  });
  app.delete("/api/notes/:id", async (req, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.json({ success: true });
  });

  // ── WISHES ─────────────────────────────────────────────────────
  app.get("/api/wishes", async (_req, res) => res.json(await storage.getWishes()));
  app.post("/api/wishes", async (req, res) => {
    try { res.status(201).json(await storage.createWish(req.body)); }
    catch (e) { res.status(400).json({ message: String(e) }); }
  });
  app.patch("/api/wishes/:id/toggle", async (req, res) => {
    const w = await storage.toggleWish(Number(req.params.id));
    if (!w) return res.status(404).json({ message: "Not found" });
    res.json(w);
  });
  app.delete("/api/wishes/:id", async (req, res) => {
    await storage.deleteWish(Number(req.params.id));
    res.json({ success: true });
  });

  // ── MOMENTS ────────────────────────────────────────────────────
  app.get("/api/moments", async (_req, res) => res.json(await storage.getMoments()));
  app.post("/api/moments", async (req, res) => {
    try { res.status(201).json(await storage.createMoment(req.body)); }
    catch (e) { res.status(400).json({ message: String(e) }); }
  });
  app.patch("/api/moments/:id/like", async (req, res) => {
    const m = await storage.likeMoment(Number(req.params.id), req.body.author || "");
    if (!m) return res.status(404).json({ message: "Not found" });
    res.json(m);
  });
  app.delete("/api/moments/:id", async (req, res) => {
    await storage.deleteMoment(Number(req.params.id));
    res.json({ success: true });
  });
  app.get("/api/moments/:id/comments", async (req, res) => res.json(await storage.getComments(Number(req.params.id))));
  app.post("/api/moments/:id/comments", async (req, res) => {
    try {
      const comment = await storage.createComment({ ...req.body, momentId: Number(req.params.id) });
      res.status(201).json(comment);
    } catch (e) { res.status(400).json({ message: String(e) }); }
  });

  // ── MESSAGES ───────────────────────────────────────────────────
  app.get("/api/messages", async (_req, res) => res.json(await storage.getMessages()));
  app.post("/api/messages", async (req, res) => {
    try { res.status(201).json(await storage.createMessage(req.body)); }
    catch (e) { res.status(400).json({ message: String(e) }); }
  });
  app.delete("/api/messages/:id", async (req, res) => {
    await storage.deleteMessage(Number(req.params.id));
    res.json({ success: true });
  });

  return httpServer;
}

export async function seedDatabase() {
  const notesList = await storage.getNotes();
  if (notesList.length === 0) {
    await storage.createNote({ content: "مرحباً بكما في عالمنا السري! 💙💛", author: "النظام" });
    await storage.createWish({ content: "أول لقاء", completed: true, author: "زكريا" });
    await storage.createMoment({ title: "البداية", description: "20 أكتوبر 2024 - عندما بدأ كل شيء جميل.", author: "زكريا" });
  }
}

export async function setupTelegramWebhook() {
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (!domain || !process.env.TELEGRAM_BOT_TOKEN) return;
  const webhookUrl = `https://${domain}/api/telegram/webhook`;
  await setWebhook(webhookUrl);
}
