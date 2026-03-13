# عالمنا السري - Our Secret World 💙💛

## About
A private romantic web app for Zakaria & Ikhlas. Built with React, TypeScript, and PostgreSQL.

## Architecture
- **Frontend**: React + TypeScript + Vite + TailwindCSS + Framer Motion
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Simple email/password (hardcoded), session in localStorage

## Login Credentials
- Email: `khalousafarouza@gmail.com`
- Password: `2076`

## Pages (Separate Routes)
- `/` - Login page with display name selection on first visit
- `/home` - Love counter from October 20, 2024
- `/notes` - Private diary with author + delete
- `/moments` - Instagram-style feed with likes & comments
- `/wishes` - Wishlist with check/uncheck + delete
- `/chat` - Real-time polling chat (3s interval)
- `/settings` - Display name, language toggle, logout

## Features
- Arabic (default) / Turkish language toggle
- RTL/LTR layout switching
- Glassmorphism design (deep blue + gold)
- Sidebar navigation (desktop) + hamburger menu (mobile)
- Framer Motion page transitions and animations
- Display name system (saved to localStorage, shown in all content)

## Database Tables
- `notes` (id, content, author, created_at)
- `wishes` (id, content, completed, author, created_at)
- `moments` (id, title, description, author, image_url, likes[], created_at)
- `messages` (id, content, author, is_me, created_at)
- `comments` (id, moment_id, content, author, created_at)

## Key Files
- `shared/schema.ts` - Drizzle ORM schema
- `server/routes.ts` - Express API routes
- `server/storage.ts` - Database storage layer
- `client/src/contexts/LanguageContext.tsx` - i18n (Arabic + Turkish)
- `client/src/components/Layout.tsx` - Sidebar layout
- `client/src/pages/` - All page components

## Run
`npm run dev` (starts Express + Vite on port 5000)
