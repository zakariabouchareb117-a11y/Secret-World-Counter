import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";
import type { Message } from "@shared/schema";

interface TypingState { username: string; isTyping: boolean; }

interface WSContextType {
  connected: boolean;
  onlineUsers: string[];
  typing: TypingState | null;
  sendMessage: (payload: { content: string; replyToId?: number; replyToContent?: string; replyToAuthor?: string }) => void;
  sendTyping: (isTyping: boolean) => void;
  sendDelete: (messageId: number) => void;
  sendRead: () => void;
  sendReact: (messageId: number, emoji: string) => void;
  onMessage: (handler: (msg: Message) => void) => () => void;
  onDelete: (handler: (id: number) => void) => () => void;
  onRead: (handler: (reader: string) => void) => () => void;
  onReact: (handler: (messageId: number, reactions: string) => void) => () => void;
}

const WSContext = createContext<WSContextType>({
  connected: false, onlineUsers: [], typing: null,
  sendMessage: () => {}, sendTyping: () => {}, sendDelete: () => {},
  sendRead: () => {}, sendReact: () => {},
  onMessage: () => () => {}, onDelete: () => () => {},
  onRead: () => () => {}, onReact: () => () => {},
});

export function WSProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typing, setTyping] = useState<TypingState | null>(null);

  const messageHandlers = useRef<Set<(msg: Message) => void>>(new Set());
  const deleteHandlers = useRef<Set<(id: number) => void>>(new Set());
  const readHandlers = useRef<Set<(reader: string) => void>>(new Set());
  const reactHandlers = useRef<Set<(messageId: number, reactions: string) => void>>(new Set());
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    if (!user) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    const proto = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      ws.send(JSON.stringify({ type: "auth", username: user.username }));
    };
    ws.onclose = () => { setConnected(false); setTimeout(connect, 3000); };
    ws.onerror = () => { ws.close(); };

    ws.onmessage = (event) => {
      let data: any;
      try { data = JSON.parse(event.data); } catch { return; }
      switch (data.type) {
        case "message":
          messageHandlers.current.forEach(h => h(data.data as Message));
          break;
        case "delete":
          deleteHandlers.current.forEach(h => h(data.messageId as number));
          break;
        case "react":
          reactHandlers.current.forEach(h => h(data.messageId as number, data.reactions as string));
          break;
        case "typing":
          if (data.username !== user.username) {
            setTyping({ username: data.username, isTyping: data.isTyping });
            if (typingTimer.current) clearTimeout(typingTimer.current);
            if (data.isTyping) { typingTimer.current = setTimeout(() => setTyping(null), 4000); }
            else { setTyping(null); }
          }
          break;
        case "read":
          readHandlers.current.forEach(h => h(data.reader as string));
          break;
        case "online":
          setOnlineUsers(data.users as string[]);
          break;
      }
    };
  }, [user]);

  useEffect(() => {
    if (user) connect();
    return () => { wsRef.current?.close(); };
  }, [user, connect]);

  const send = useCallback((data: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.send(JSON.stringify(data));
  }, []);

  const sendMessage = useCallback((payload: { content: string; replyToId?: number; replyToContent?: string; replyToAuthor?: string }) => {
    send({ type: "message", author: user?.username, ...payload });
  }, [send, user]);

  const sendTyping = useCallback((isTyping: boolean) => {
    send({ type: "typing", username: user?.username, isTyping });
  }, [send, user]);

  const sendDelete = useCallback((messageId: number) => {
    send({ type: "delete", messageId, author: user?.username });
  }, [send, user]);

  const sendRead = useCallback(() => {
    send({ type: "read", author: user?.username });
  }, [send, user]);

  const sendReact = useCallback((messageId: number, emoji: string) => {
    send({ type: "react", messageId, emoji, username: user?.username });
  }, [send, user]);

  const onMessage = useCallback((handler: (msg: Message) => void) => {
    messageHandlers.current.add(handler);
    return () => messageHandlers.current.delete(handler);
  }, []);

  const onDelete = useCallback((handler: (id: number) => void) => {
    deleteHandlers.current.add(handler);
    return () => deleteHandlers.current.delete(handler);
  }, []);

  const onRead = useCallback((handler: (reader: string) => void) => {
    readHandlers.current.add(handler);
    return () => readHandlers.current.delete(handler);
  }, []);

  const onReact = useCallback((handler: (messageId: number, reactions: string) => void) => {
    reactHandlers.current.add(handler);
    return () => reactHandlers.current.delete(handler);
  }, []);

  return (
    <WSContext.Provider value={{
      connected, onlineUsers, typing,
      sendMessage, sendTyping, sendDelete, sendRead, sendReact,
      onMessage, onDelete, onRead, onReact,
    }}>
      {children}
    </WSContext.Provider>
  );
}

export const useWS = () => useContext(WSContext);
