import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

const HER_EMAIL = "khalousafarouza@gmail.com";
const HER_PASSWORD = "2076";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  app.post('/api/login', (req, res) => {
    try {
      const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
      if (email === HER_EMAIL && password === HER_PASSWORD) {
        res.json({ success: true });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Notes
  app.get('/api/notes', async (_req, res) => {
    res.json(await storage.getNotes());
  });
  app.post('/api/notes', async (req, res) => {
    try {
      const note = await storage.createNote(req.body);
      res.status(201).json(note);
    } catch (e) {
      res.status(400).json({ message: String(e) });
    }
  });
  app.delete('/api/notes/:id', async (req, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.json({ success: true });
  });

  // Wishes
  app.get('/api/wishes', async (_req, res) => {
    res.json(await storage.getWishes());
  });
  app.post('/api/wishes', async (req, res) => {
    try {
      const wish = await storage.createWish(req.body);
      res.status(201).json(wish);
    } catch (e) {
      res.status(400).json({ message: String(e) });
    }
  });
  app.patch('/api/wishes/:id/toggle', async (req, res) => {
    const wish = await storage.toggleWish(Number(req.params.id));
    if (!wish) return res.status(404).json({ message: "Not found" });
    res.json(wish);
  });
  app.delete('/api/wishes/:id', async (req, res) => {
    await storage.deleteWish(Number(req.params.id));
    res.json({ success: true });
  });

  // Moments
  app.get('/api/moments', async (_req, res) => {
    res.json(await storage.getMoments());
  });
  app.post('/api/moments', async (req, res) => {
    try {
      const moment = await storage.createMoment(req.body);
      res.status(201).json(moment);
    } catch (e) {
      res.status(400).json({ message: String(e) });
    }
  });
  app.patch('/api/moments/:id/like', async (req, res) => {
    const { author } = req.body;
    const moment = await storage.likeMoment(Number(req.params.id), author || "");
    if (!moment) return res.status(404).json({ message: "Not found" });
    res.json(moment);
  });
  app.delete('/api/moments/:id', async (req, res) => {
    await storage.deleteMoment(Number(req.params.id));
    res.json({ success: true });
  });
  app.get('/api/moments/:id/comments', async (req, res) => {
    res.json(await storage.getComments(Number(req.params.id)));
  });
  app.post('/api/moments/:id/comments', async (req, res) => {
    try {
      const comment = await storage.createComment({ ...req.body, momentId: Number(req.params.id) });
      res.status(201).json(comment);
    } catch (e) {
      res.status(400).json({ message: String(e) });
    }
  });

  // Messages
  app.get('/api/messages', async (_req, res) => {
    res.json(await storage.getMessages());
  });
  app.post('/api/messages', async (req, res) => {
    try {
      const message = await storage.createMessage(req.body);
      res.status(201).json(message);
    } catch (e) {
      res.status(400).json({ message: String(e) });
    }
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
