import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wishes = pgTable("wishes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moments = pgTable("moments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  isMe: boolean("is_me").default(true), // To differentiate sender visually if needed
  createdAt: timestamp("created_at").defaultNow(),
});

// Base Schemas
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, createdAt: true });
export const insertWishSchema = createInsertSchema(wishes).omit({ id: true, createdAt: true });
export const insertMomentSchema = createInsertSchema(moments).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });

// Types
export type Note = typeof notes.$inferSelect;
export type Wish = typeof wishes.$inferSelect;
export type Moment = typeof moments.$inferSelect;
export type Message = typeof messages.$inferSelect;

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertWish = z.infer<typeof insertWishSchema>;
export type InsertMoment = z.infer<typeof insertMomentSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
