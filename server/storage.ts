import { db } from "./db";
import {
  notes, wishes, moments, messages,
  type Note, type InsertNote,
  type Wish, type InsertWish,
  type Moment, type InsertMoment,
  type Message, type InsertMessage
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Notes
  getNotes(): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  
  // Wishes
  getWishes(): Promise<Wish[]>;
  createWish(wish: InsertWish): Promise<Wish>;
  toggleWish(id: number): Promise<Wish | undefined>;

  // Moments
  getMoments(): Promise<Moment[]>;
  createMoment(moment: InsertMoment): Promise<Moment>;

  // Messages
  getMessages(): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  // Notes
  async getNotes(): Promise<Note[]> {
    return await db.select().from(notes).orderBy(desc(notes.createdAt));
  }
  async createNote(note: InsertNote): Promise<Note> {
    const [newNote] = await db.insert(notes).values(note).returning();
    return newNote;
  }

  // Wishes
  async getWishes(): Promise<Wish[]> {
    return await db.select().from(wishes).orderBy(desc(wishes.createdAt));
  }
  async createWish(wish: InsertWish): Promise<Wish> {
    const [newWish] = await db.insert(wishes).values(wish).returning();
    return newWish;
  }
  async toggleWish(id: number): Promise<Wish | undefined> {
    const wish = await db.select().from(wishes).where(eq(wishes.id, id));
    if (!wish.length) return undefined;
    
    const [updated] = await db.update(wishes)
      .set({ completed: !wish[0].completed })
      .where(eq(wishes.id, id))
      .returning();
    return updated;
  }

  // Moments
  async getMoments(): Promise<Moment[]> {
    return await db.select().from(moments).orderBy(desc(moments.createdAt));
  }
  async createMoment(moment: InsertMoment): Promise<Moment> {
    const [newMoment] = await db.insert(moments).values(moment).returning();
    return newMoment;
  }

  // Messages
  async getMessages(): Promise<Message[]> {
    return await db.select().from(messages).orderBy(messages.createdAt);
  }
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }
}

export const storage = new DatabaseStorage();
