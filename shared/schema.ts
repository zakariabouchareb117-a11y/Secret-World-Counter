import { pgTable, text, serial, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  status: text("status").default("pending"), // pending | approved | rejected
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  author: text("author").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wishes = pgTable("wishes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  completed: boolean("completed").default(false),
  author: text("author").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moments = pgTable("moments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  author: text("author").default(""),
  imageUrl: text("image_url"),
  likes: text("likes").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  author: text("author").default(""),
  isMe: boolean("is_me").default(true),
  replyToId: integer("reply_to_id"),
  replyToContent: text("reply_to_content"),
  replyToAuthor: text("reply_to_author"),
  deleted: boolean("deleted").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  momentId: integer("moment_id").notNull(),
  content: text("content").notNull(),
  author: text("author").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, createdAt: true });
export const insertWishSchema = createInsertSchema(wishes).omit({ id: true, createdAt: true });
export const insertMomentSchema = createInsertSchema(moments).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type Wish = typeof wishes.$inferSelect;
export type Moment = typeof moments.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Comment = typeof comments.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertWish = z.infer<typeof insertWishSchema>;
export type InsertMoment = z.infer<typeof insertMomentSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
