import { db } from "./db";
import {
  users, notes, wishes, moments, messages, comments,
  type User, type InsertUser,
  type Note, type InsertNote,
  type Wish, type InsertWish,
  type Moment, type InsertMoment,
  type Message, type InsertMessage,
  type Comment, type InsertComment
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Admin
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: number, status: string): Promise<User | undefined>;
  ensureAdminExists(): Promise<void>;
  isUserAdmin(id: number): Promise<boolean>;

  // Notes
  getNotes(): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  deleteNote(id: number): Promise<void>;

  // Wishes
  getWishes(): Promise<Wish[]>;
  createWish(wish: InsertWish): Promise<Wish>;
  toggleWish(id: number): Promise<Wish | undefined>;
  deleteWish(id: number): Promise<void>;

  // Moments
  getMoments(): Promise<Moment[]>;
  createMoment(moment: InsertMoment): Promise<Moment>;
  likeMoment(id: number, author: string): Promise<Moment | undefined>;
  deleteMoment(id: number): Promise<void>;

  // Comments
  getComments(momentId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Messages
  getMessages(): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  deleteMessage(id: number): Promise<void>;
  markMessagesRead(reader: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.email, email));
    return u;
  }
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.username, username));
    return u;
  }
  async getUserById(id: number): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.id, id));
    return u;
  }
  async createUser(user: InsertUser): Promise<User> {
    const [u] = await db.insert(users).values(user).returning();
    return u;
  }

  // ── Admin ─────────────────────────────────────────
  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }
  async updateUserStatus(id: number, status: string): Promise<User | undefined> {
    const [u] = await db.update(users).set({ status }).where(eq(users.id, id)).returning();
    return u;
  }
  async isUserAdmin(id: number): Promise<boolean> {
    const [u] = await db.select({ isAdmin: users.isAdmin }).from(users).where(eq(users.id, id));
    return u?.isAdmin === true;
  }
  async ensureAdminExists(): Promise<void> {
    // Make first user an admin if no admin exists
    const allUsers = await db.select().from(users);
    const hasAdmin = allUsers.some(u => u.isAdmin);
    if (!hasAdmin && allUsers.length > 0) {
      await db.update(users)
        .set({ isAdmin: true, status: "approved" })
        .where(eq(users.id, allUsers[0].id));
    }
  }

  async getNotes(): Promise<Note[]> {
    return await db.select().from(notes).orderBy(desc(notes.createdAt));
  }
  async createNote(note: InsertNote): Promise<Note> {
    const [n] = await db.insert(notes).values(note).returning();
    return n;
  }
  async deleteNote(id: number): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }

  async getWishes(): Promise<Wish[]> {
    return await db.select().from(wishes).orderBy(desc(wishes.createdAt));
  }
  async createWish(wish: InsertWish): Promise<Wish> {
    const [w] = await db.insert(wishes).values(wish).returning();
    return w;
  }
  async toggleWish(id: number): Promise<Wish | undefined> {
    const [w] = await db.select().from(wishes).where(eq(wishes.id, id));
    if (!w) return undefined;
    const [updated] = await db.update(wishes).set({ completed: !w.completed }).where(eq(wishes.id, id)).returning();
    return updated;
  }
  async deleteWish(id: number): Promise<void> {
    await db.delete(wishes).where(eq(wishes.id, id));
  }

  async getMoments(): Promise<Moment[]> {
    return await db.select().from(moments).orderBy(desc(moments.createdAt));
  }
  async createMoment(moment: InsertMoment): Promise<Moment> {
    const [m] = await db.insert(moments).values(moment).returning();
    return m;
  }
  async likeMoment(id: number, author: string): Promise<Moment | undefined> {
    const [m] = await db.select().from(moments).where(eq(moments.id, id));
    if (!m) return undefined;
    const likes = m.likes ?? [];
    const newLikes = likes.includes(author) ? likes.filter(l => l !== author) : [...likes, author];
    const [updated] = await db.update(moments).set({ likes: newLikes }).where(eq(moments.id, id)).returning();
    return updated;
  }
  async deleteMoment(id: number): Promise<void> {
    await db.delete(comments).where(eq(comments.momentId, id));
    await db.delete(moments).where(eq(moments.id, id));
  }

  async getComments(momentId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.momentId, momentId)).orderBy(comments.createdAt);
  }
  async createComment(comment: InsertComment): Promise<Comment> {
    const [c] = await db.insert(comments).values(comment).returning();
    return c;
  }

  async getMessages(): Promise<Message[]> {
    return await db.select().from(messages).orderBy(messages.createdAt);
  }
  async createMessage(message: InsertMessage): Promise<Message> {
    const [msg] = await db.insert(messages).values(message).returning();
    return msg;
  }
  async deleteMessage(id: number): Promise<void> {
    await db.update(messages).set({ deleted: true, content: "🗑️ تم حذف هذه الرسالة" }).where(eq(messages.id, id));
  }
  async markMessagesRead(reader: string): Promise<void> {
    await db.update(messages)
      .set({ readAt: new Date() })
      .where(eq(messages.deleted, false));
  }
}

export const storage = new DatabaseStorage();
