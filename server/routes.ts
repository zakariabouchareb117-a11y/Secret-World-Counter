import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

const HER_EMAIL = "khalousafarouza@gmail.com";
const HER_PASSWORD = "2076";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth
  app.post(api.auth.login.path, (req, res) => {
    try {
      const { email, password } = api.auth.login.input.parse(req.body);
      if (email === HER_EMAIL && password === HER_PASSWORD) {
        res.json({ success: true });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // Notes
  app.get(api.notes.list.path, async (_req, res) => {
    const notes = await storage.getNotes();
    res.json(notes);
  });
  app.post(api.notes.create.path, async (req, res) => {
    try {
      const input = api.notes.create.input.parse(req.body);
      const note = await storage.createNote(input);
      res.status(201).json(note);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  // Wishes
  app.get(api.wishes.list.path, async (_req, res) => {
    const wishes = await storage.getWishes();
    res.json(wishes);
  });
  app.post(api.wishes.create.path, async (req, res) => {
    try {
      const input = api.wishes.create.input.parse(req.body);
      const wish = await storage.createWish(input);
      res.status(201).json(wish);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });
  app.patch(api.wishes.toggle.path, async (req, res) => {
    const wish = await storage.toggleWish(Number(req.params.id));
    if (!wish) {
      return res.status(404).json({ message: "Wish not found" });
    }
    res.json(wish);
  });

  // Moments
  app.get(api.moments.list.path, async (_req, res) => {
    const moments = await storage.getMoments();
    res.json(moments);
  });
  app.post(api.moments.create.path, async (req, res) => {
    try {
      const input = api.moments.create.input.parse(req.body);
      const moment = await storage.createMoment(input);
      res.status(201).json(moment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  // Messages
  app.get(api.messages.list.path, async (_req, res) => {
    const messages = await storage.getMessages();
    res.json(messages);
  });
  app.post(api.messages.create.path, async (req, res) => {
    try {
      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const notes = await storage.getNotes();
  if (notes.length === 0) {
    await storage.createNote({ content: "Welcome to our secret world! 💙💛" });
    await storage.createWish({ content: "Our First Meeting", completed: true });
    await storage.createMoment({ title: "The Beginning", description: "October 20, 2024 - When it all started." });
  }
}

// Call seed (we'll call this after DB push later)
export { seedDatabase };
