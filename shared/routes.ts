import { z } from 'zod';
import { insertNoteSchema, insertWishSchema, insertMomentSchema, insertMessageSchema, insertCommentSchema, notes, wishes, moments, messages, comments } from './schema';

export { insertNoteSchema, insertWishSchema, insertMomentSchema, insertMessageSchema, insertCommentSchema };
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertWish = z.infer<typeof insertWishSchema>;
export type InsertMoment = z.infer<typeof insertMomentSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: { 200: z.object({ success: z.boolean() }) },
    },
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/notes' as const,
      responses: { 200: z.array(z.custom<typeof notes.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/notes' as const,
      input: insertNoteSchema,
      responses: { 201: z.custom<typeof notes.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/notes/:id' as const,
    },
  },
  wishes: {
    list: {
      method: 'GET' as const,
      path: '/api/wishes' as const,
      responses: { 200: z.array(z.custom<typeof wishes.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/wishes' as const,
      input: insertWishSchema,
      responses: { 201: z.custom<typeof wishes.$inferSelect>() },
    },
    toggle: {
      method: 'PATCH' as const,
      path: '/api/wishes/:id/toggle' as const,
      responses: { 200: z.custom<typeof wishes.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/wishes/:id' as const,
    },
  },
  moments: {
    list: {
      method: 'GET' as const,
      path: '/api/moments' as const,
      responses: { 200: z.array(z.custom<typeof moments.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/moments' as const,
      input: insertMomentSchema,
      responses: { 201: z.custom<typeof moments.$inferSelect>() },
    },
    like: {
      method: 'PATCH' as const,
      path: '/api/moments/:id/like' as const,
      responses: { 200: z.custom<typeof moments.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/moments/:id' as const,
    },
    comments: {
      list: {
        method: 'GET' as const,
        path: '/api/moments/:id/comments' as const,
        responses: { 200: z.array(z.custom<typeof comments.$inferSelect>()) },
      },
      create: {
        method: 'POST' as const,
        path: '/api/moments/:id/comments' as const,
        input: insertCommentSchema,
        responses: { 201: z.custom<typeof comments.$inferSelect>() },
      },
    },
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages' as const,
      responses: { 200: z.array(z.custom<typeof messages.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/messages' as const,
      input: insertMessageSchema,
      responses: { 201: z.custom<typeof messages.$inferSelect>() },
    },
  },
};
