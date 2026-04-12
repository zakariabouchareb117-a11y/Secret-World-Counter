import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import { storage } from "./storage";

export type WSEvent =
  | { type: "auth"; username: string }
  | { type: "message"; content: string; author: string; replyToId?: number; replyToContent?: string; replyToAuthor?: string }
  | { type: "delete"; messageId: number; author: string }
  | { type: "typing"; username: string; isTyping: boolean }
  | { type: "read"; author: string };

export type WSBroadcast =
  | { type: "message"; data: any }
  | { type: "delete"; messageId: number }
  | { type: "typing"; username: string; isTyping: boolean }
  | { type: "read"; reader: string }
  | { type: "online"; users: string[] };

interface Client {
  ws: WebSocket;
  username: string;
}

const clients = new Map<WebSocket, Client>();

function broadcast(data: WSBroadcast, exclude?: WebSocket) {
  const payload = JSON.stringify(data);
  clients.forEach(({ ws }) => {
    if (ws !== exclude && ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  });
}

function broadcastAll(data: WSBroadcast) {
  const payload = JSON.stringify(data);
  clients.forEach(({ ws }) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(payload);
  });
}

function getOnlineUsers(): string[] {
  return Array.from(clients.values()).map(c => c.username);
}

export function setupWebSocket(httpServer: Server) {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws) => {
    clients.set(ws, { ws, username: "" });

    ws.on("message", async (raw) => {
      let event: WSEvent;
      try {
        event = JSON.parse(raw.toString());
      } catch {
        return;
      }

      const client = clients.get(ws);
      if (!client) return;

      switch (event.type) {
        case "auth": {
          client.username = event.username;
          // Announce online status
          broadcastAll({ type: "online", users: getOnlineUsers() });
          break;
        }

        case "message": {
          if (!client.username) break;
          try {
            const saved = await storage.createMessage({
              content: event.content,
              author: event.author || client.username,
              isMe: true,
              replyToId: event.replyToId,
              replyToContent: event.replyToContent,
              replyToAuthor: event.replyToAuthor,
              deleted: false,
            });
            broadcastAll({ type: "message", data: saved });
          } catch (e) {
            console.error("WS message save error:", e);
          }
          break;
        }

        case "delete": {
          if (!client.username) break;
          // Reject invalid IDs (optimistic/negative IDs never exist in DB)
          const mid = event.messageId;
          if (!Number.isInteger(mid) || mid <= 0 || mid > 2_147_483_647) break;
          await storage.deleteMessage(mid);
          broadcastAll({ type: "delete", messageId: mid });
          break;
        }

        case "typing": {
          broadcast({ type: "typing", username: event.username || client.username, isTyping: event.isTyping }, ws);
          break;
        }

        case "read": {
          if (!client.username) break;
          await storage.markMessagesRead(client.username);
          broadcast({ type: "read", reader: client.username }, ws);
          break;
        }
      }
    });

    ws.on("close", () => {
      const client = clients.get(ws);
      clients.delete(ws);
      if (client?.username) {
        broadcastAll({ type: "online", users: getOnlineUsers() });
      }
    });

    ws.on("error", () => {
      clients.delete(ws);
    });
  });

  return wss;
}
