import { z } from 'zod';
import { insertNoteSchema, insertWishSchema, insertMomentSchema, insertMessageSchema, notes, wishes, moments, messages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  notes: {
    list: {
      method: 'GET' as const,
      path: '/api/notes' as const,
      responses: {
        200: z.array(z.custom<typeof notes.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/notes' as const,
      input: insertNoteSchema,
      responses: {
        201: z.custom<typeof notes.$inferSelect>(),
      },
    },
  },
  wishes: {
    list: {
      method: 'GET' as const,
      path: '/api/wishes' as const,
      responses: {
        200: z.array(z.custom<typeof wishes.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/wishes' as const,
      input: insertWishSchema,
      responses: {
        201: z.custom<typeof wishes.$inferSelect>(),
      },
    },
    toggle: {
      method: 'PATCH' as const,
      path: '/api/wishes/:id/toggle' as const,
      responses: {
        200: z.custom<typeof wishes.$inferSelect>(),
      },
    },
  },
  moments: {
    list: {
      method: 'GET' as const,
      path: '/api/moments' as const,
      responses: {
        200: z.array(z.custom<typeof moments.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/moments' as const,
      input: insertMomentSchema,
      responses: {
        201: z.custom<typeof moments.$inferSelect>(),
      },
    },
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/messages' as const,
      input: insertMessageSchema,
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
