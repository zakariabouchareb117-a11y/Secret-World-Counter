# عالمنا السري - Our Secret World 💙💛

## About
A private romantic web app for Zakaria & Ikhlas. Built with React, TypeScript, and PostgreSQL.
Love counter starts: October 20, 2024.

## Architecture
- **Frontend**: React + TypeScript + Vite + TailwindCSS + Framer Motion
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: bcryptjs password hashing, session in localStorage
- **Real-time**: WebSocket (ws package) on `/ws` path

## Technical Infrastructure

### Real-time (WebSocket)
- Server: `server/ws.ts` — WebSocket server on `/ws` path
- Client: `client/src/contexts/WSContext.tsx` — manages connection, reconnection, event subscriptions
- Events: `message`, `typing`, `delete`, `read`, `auth`, `online`
- Auto-reconnect every 3 seconds on disconnect

### PWA (Progressive Web App)
- Manifest: `client/public/manifest.json`
- Service Worker: `client/public/sw.js` — offline support + push notification ready
- Install prompt: `client/src/components/InstallPWA.tsx` — shows after 3s if not installed
- Icon: `client/public/icon.svg`

### Security
- Rate limiting: in-memory, per-IP
  - `/api/register` → 5 req/min
  - `/api/login` → 10 req/min
  - `/api/upload` → 30 req/min
- Security headers: X-Content-Type-Options, X-Frame-Options on all `/api` routes
- Passwords hashed with bcryptjs (10 rounds)

### Error Handling
- Error Boundary: `client/src/components/ErrorBoundary.tsx` — wraps entire app
- Server error handler in `server/index.ts`

### UI Components
- Skeleton loaders: `client/src/components/Skeleton.tsx`
  - `NotesSkeleton`, `WishesSkeleton`, `MomentsSkeleton`, `HomeSkeleton`
- Chat: Optimistic UI, typing indicator, read receipts (✓/✓✓), connection banner
- Haptic feedback via `navigator.vibrate()` on send/delete

### Image Storage
- Base64 encoded, compressed client-side (Canvas API, 1080px, 82% JPEG)
- Stored directly in PostgreSQL `image_url` column
- No file system dependency

## Pages
- `/` — Login (register/login)
- `/home` — Dashboard with love counter + feature grid
- `/notes` — Private diary notes
- `/moments` — Instagram-style feed (likes, comments, double-tap)
- `/wishes` — Wishlist with progress bar
- `/chat` — Real-time WebSocket chat with typing + read receipts
- `/settings` — Language toggle, theme switcher (blue/gold/pink/mixed aurora)

## Design System
- Glassmorphism: `rgba(255,255,255,0.1)` + `backdrop-filter: blur(20-30px)`
- Colors: Deep navy (#0d0d2b) + Gold (#FFD700) + Blue (#4488ff)
- Themes: blue, gold, pink, mixed (animated aurora CSS)
- Typography: IBM Plex Sans Arabic + Inter
- RTL Arabic (default) / LTR Turkish language toggle

## Schema (shared/schema.ts)
- `users` — id, username, email, password, createdAt
- `notes` — id, content, author, createdAt
- `wishes` — id, content, completed, author, createdAt
- `moments` — id, title, description, author, imageUrl, likes[], createdAt
- `messages` — id, content, author, isMe, replyToId, replyToContent, replyToAuthor, deleted, readAt, createdAt
- `comments` — id, momentId, content, author, createdAt

## Key Files
- `shared/schema.ts` — DB schema + types
- `server/routes.ts` — REST API routes with rate limiting
- `server/ws.ts` — WebSocket server
- `server/storage.ts` — DB operations (IStorage interface)
- `client/src/contexts/WSContext.tsx` — WebSocket client context
- `client/src/contexts/ThemeContext.tsx` — Theme management
- `client/src/components/Layout.tsx` — Navigation (desktop sidebar + mobile bottom bar)
- `client/src/pages/Chat.tsx` — Real-time chat with WebSocket
