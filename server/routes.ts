import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import bcrypt from "bcryptjs";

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

// Clean up old entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  rateLimitStore.forEach((v, k) => { if (now > v.resetAt) rateLimitStore.delete(k); });
}, 600_000);

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  // ── Security headers ──────────────────────────────────────
  app.use("/api", (_, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });

  // ── AUTH ──────────────────────────────────────────────────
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
      const user = await storage.createUser({ username, email, password: hashed });
      res.status(201).json({ id: user.id, username: user.username, email: user.email });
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

      res.json({ success: true, id: user.id, username: user.username, email: user.email });
    } catch {
      res.status(400).json({ message: "بيانات غير صحيحة" });
    }
  });

  // ── IMAGE UPLOAD (base64 → stored in DB via imageUrl) ────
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

  // ── NOTES ─────────────────────────────────────────────────
  app.get("/api/notes", async (_req, res) => res.json(await storage.getNotes()));
  app.post("/api/notes", async (req, res) => {
    try { res.status(201).json(await storage.createNote(req.body)); }
    catch (e) { res.status(400).json({ message: String(e) }); }
  });
  app.delete("/api/notes/:id", async (req, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.json({ success: true });
  });

  // ── WISHES ────────────────────────────────────────────────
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

  // ── MOMENTS ───────────────────────────────────────────────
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

  // ── MESSAGES ──────────────────────────────────────────────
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
