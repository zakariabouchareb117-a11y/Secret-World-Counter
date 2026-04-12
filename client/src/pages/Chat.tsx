import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Reply, Trash2, X, Smile, Wifi, WifiOff } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useWS } from "@/contexts/WSContext";
import { useQuery } from "@tanstack/react-query";
import type { Message } from "@shared/schema";

const QUICK_REACTIONS = ["❤️", "😍", "💙", "😊", "🥰", "💛"];

function timeLabel(date: string | Date | null): string {
  if (!date) return "";
  return new Date(date as string).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function dateSeparator(date: string | Date | null): string {
  if (!date) return "";
  const d = new Date(date as string);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return "اليوم";
  if (diff === 1) return "أمس";
  return d.toLocaleDateString("ar-SA", { weekday: "long", month: "short", day: "numeric" });
}

function MessageSkeleton({ own }: { own: boolean }) {
  return (
    <div className={`flex items-end gap-2 mb-3 ${own ? "flex-row-reverse" : "flex-row"}`}>
      {!own && <div className="w-7 h-7 rounded-full bg-white/10 animate-pulse flex-shrink-0" />}
      <div className={`flex flex-col gap-1 ${own ? "items-end" : "items-start"}`}>
        <div className={`h-10 rounded-2xl animate-pulse bg-white/10 ${own ? "w-36" : "w-44"}`} />
        <div className="h-3 w-10 rounded animate-pulse bg-white/6" />
      </div>
    </div>
  );
}

interface ReplyData { id: number; content: string; author: string; }

export default function Chat() {
  const { t } = useLang();
  const { user } = useAuth();
  const themeCtx = useTheme();
  const ws = useWS();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [replyTo, setReplyTo] = useState<ReplyData | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [reactingId, setReactingId] = useState<number | null>(null);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const myName = user?.username || "أنا";

  // ── Load initial messages ──────────────────────────
  const { data: initialMessages, isLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const r = await fetch("/api/messages");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  // Sync initial data to local state when query completes
  useEffect(() => {
    if (initialMessages) setMessages(initialMessages);
  }, [initialMessages]);

  // ── WebSocket events ───────────────────────────────
  useEffect(() => {
    const unsubMsg = ws.onMessage((msg) => {
      setMessages(prev => {
        if (prev.find(m => m.id === msg.id)) return prev;
        // vibrate on incoming message
        if (msg.author !== myName && navigator.vibrate) navigator.vibrate(40);
        return [...prev, msg];
      });
    });

    const unsubDel = ws.onDelete((id) => {
      setMessages(prev => prev.map(m =>
        m.id === id ? { ...m, deleted: true, content: "🗑️ تم حذف هذه الرسالة" } : m
      ));
    });

    const unsubRead = ws.onRead((reader) => {
      if (reader !== myName) {
        setReadIds(new Set(messages.map(m => m.id)));
      }
    });

    return () => { unsubMsg(); unsubDel(); unsubRead(); };
  }, [ws, myName, messages]);

  // ── Mark messages as read when entering chat ───────
  useEffect(() => {
    ws.sendRead();
  }, []);

  // ── Auto-scroll ────────────────────────────────────
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    if (isNearBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [messages, ws.typing]);

  // ── Send message ───────────────────────────────────
  const handleSend = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || !ws.connected) return;

    // Optimistic: add temp message immediately
    const tempId = `temp-${Date.now()}`;
    const optimistic: Message = {
      id: -Date.now(),
      content: text,
      author: myName,
      isMe: true,
      replyToId: replyTo?.id ?? null,
      replyToContent: replyTo?.content ?? null,
      replyToAuthor: replyTo?.author ?? null,
      deleted: false,
      readAt: null,
      createdAt: new Date(),
    };
    setMessages(prev => [...prev, optimistic]);
    setPendingIds(prev => new Set(prev).add(tempId));

    ws.sendMessage({
      content: text,
      replyToId: replyTo?.id,
      replyToContent: replyTo?.content,
      replyToAuthor: replyTo?.author,
    });

    if (navigator.vibrate) navigator.vibrate(30);
    setInput("");
    setReplyTo(null);
    if (typingTimeout.current) { clearTimeout(typingTimeout.current); ws.sendTyping(false); }
  }, [input, replyTo, ws, myName]);

  // ── Typing indicator ───────────────────────────────
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    ws.sendTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => ws.sendTyping(false), 2000);
  }, [ws]);

  const handleQuickReaction = (emoji: string) => {
    ws.sendMessage({ content: emoji });
    setReactingId(null);
    if (navigator.vibrate) navigator.vibrate(30);
  };

  // ── Group by date ──────────────────────────────────
  const grouped: { date: string; messages: Message[] }[] = [];
  messages.forEach((msg) => {
    const label = dateSeparator(msg.createdAt);
    const last = grouped[grouped.length - 1];
    if (!last || last.date !== label) grouped.push({ date: label, messages: [msg] });
    else last.messages.push(msg);
  });

  const partnerOnline = ws.onlineUsers.some(u => u !== myName);

  return (
    <div className="flex flex-col" style={{ height: "calc(100dvh - 116px)" }}>

      {/* ── Connection Banner ─────────────────────── */}
      <AnimatePresence>
        {!ws.connected && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex items-center justify-center gap-2 px-4 py-1.5 text-xs font-medium flex-shrink-0"
            style={{ background: "rgba(239,68,68,0.15)", borderBottom: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}
          >
            <WifiOff size={12} />
            <span>جاري الاتصال...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chat Header ─────────────────────────── */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="relative">
          <div
            className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-400 via-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-base shadow-lg"
            style={{ boxShadow: `0 0 15px ${themeCtx.theme.accent}44` }}
          >
            💑
          </div>
          <div
            className={`absolute bottom-0 end-0 w-3.5 h-3.5 rounded-full border-2 border-black/30 shadow-md transition-colors duration-500 ${partnerOnline ? "bg-green-400" : "bg-gray-500"}`}
          />
        </div>
        <div className="flex-1">
          <p className="text-white font-black text-base leading-tight">زكريا & إخلاص 💙</p>
          <div className="flex items-center gap-1.5">
            {ws.typing?.isTyping ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs font-medium"
                style={{ color: themeCtx.theme.accent }}
              >
                <span className="inline-flex gap-0.5 items-center">
                  {ws.typing.username} يكتب
                  <span className="inline-flex gap-0.5 ms-1">
                    {[0, 1, 2].map(i => (
                      <motion.span
                        key={i}
                        className="w-1 h-1 rounded-full inline-block"
                        style={{ background: themeCtx.theme.accent }}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                </span>
              </motion.p>
            ) : (
              <p className={`text-xs font-medium ${partnerOnline ? "text-green-400" : "text-white/40"}`}>
                {partnerOnline ? "متصل الآن ·" : "غير متصل ·"} {t.appName}
              </p>
            )}
            {ws.connected && (
              <Wifi size={10} className="text-green-400/60" />
            )}
          </div>
        </div>
      </div>

      {/* ── Messages ─────────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
        style={{ background: "rgba(0,0,0,0.10)" }}
      >
        {isLoading ? (
          <div className="space-y-2 pt-4">
            {[false, true, false, true, true, false].map((own, i) => (
              <MessageSkeleton key={i} own={own} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="text-5xl">💬</div>
            <p className="text-white/35 text-sm">{t.noMessages}</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {grouped.map(({ date, messages: grpMsgs }) => (
              <div key={date}>
                <div className="flex items-center justify-center my-4">
                  <div className="bg-black/30 backdrop-blur-sm text-white/40 text-xs px-3 py-1 rounded-full border border-white/8">
                    {date}
                  </div>
                </div>

                {grpMsgs.map((msg) => {
                  const isOwn = msg.author === myName;
                  const isDeleted = msg.deleted;
                  const isRead = readIds.has(msg.id) || !!msg.readAt;
                  const isOptimistic = msg.id < 0;

                  return (
                    <motion.div
                      key={msg.id}
                      layout
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: isOptimistic ? 0.75 : 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", damping: 22, stiffness: 300 }}
                      className={`flex items-end gap-2 mb-1.5 group ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                      onMouseEnter={() => !isDeleted && setHoveredId(msg.id)}
                      onMouseLeave={() => { setHoveredId(null); if (reactingId === msg.id) setReactingId(null); }}
                    >
                      {/* Avatar */}
                      {!isOwn && (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-black flex-shrink-0 mb-1 shadow">
                          {(msg.author || "م")[0].toUpperCase()}
                        </div>
                      )}

                      <div className={`flex flex-col max-w-[72%] ${isOwn ? "items-end" : "items-start"}`}>
                        {!isOwn && !isDeleted && (
                          <span className="text-white/40 text-[11px] mb-0.5 ms-1">{msg.author}</span>
                        )}

                        {/* Reply preview */}
                        {msg.replyToContent && !isDeleted && (
                          <div className={`text-xs mb-1 px-3 py-2 rounded-xl max-w-full border-s-2 ${isOwn ? "bg-white/8 border-gold" : "bg-white/8 border-purple-400"}`}
                            style={{ borderColor: isOwn ? themeCtx.theme.accent : "#c084fc" }}>
                            <span className="font-bold" style={{ color: isOwn ? themeCtx.theme.accent : "#c084fc" }}>{msg.replyToAuthor}</span>
                            <p className="text-white/50 truncate mt-0.5">{msg.replyToContent}</p>
                          </div>
                        )}

                        {/* Bubble */}
                        <div
                          className={`relative px-4 py-2.5 shadow-md transition-all ${isOwn ? "rounded-2xl rounded-br-sm" : "rounded-2xl rounded-bl-sm"} ${isDeleted ? "opacity-50 italic" : ""}`}
                          style={
                            isOwn
                              ? {
                                  background: themeCtx.theme.isAnimated
                                    ? "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,170,0,0.9))"
                                    : `${themeCtx.theme.accent}E0`,
                                  color: themeCtx.theme.accentText,
                                }
                              : { background: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.9)" }
                          }
                        >
                          <p className="text-sm leading-relaxed">{msg.content}</p>
                          <div className={`flex items-center gap-1 mt-1 ${isOwn ? "justify-end" : "justify-start"}`}>
                            <span className={`text-[10px] opacity-60 ${isOwn ? "" : "text-white/40"}`}>
                              {timeLabel(msg.createdAt)}
                            </span>
                            {isOwn && !isDeleted && (
                              <span
                                className="text-[11px] font-bold transition-colors duration-500"
                                style={{ color: isRead ? themeCtx.theme.accent : "rgba(255,255,255,0.4)" }}
                                title={isRead ? "تمت القراءة" : "تم الإرسال"}
                              >
                                {isOptimistic ? "○" : isRead ? "✓✓" : "✓"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Hover actions */}
                      <AnimatePresence>
                        {!isDeleted && hoveredId === msg.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className={`flex gap-1 mb-2 ${isOwn ? "me-1" : "ms-1"}`}
                          >
                            <button
                              onClick={() => setReactingId(reactingId === msg.id ? null : msg.id)}
                              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all"
                            >
                              <Smile size={13} />
                            </button>
                            <button
                              onClick={() => { setReplyTo({ id: msg.id, content: msg.content, author: msg.author || "" }); inputRef.current?.focus(); }}
                              className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all"
                            >
                              <Reply size={13} />
                            </button>
                            {isOwn && (
                              <button
                                onClick={() => { ws.sendDelete(msg.id); if (navigator.vibrate) navigator.vibrate([10, 20, 10]); }}
                                className="w-7 h-7 rounded-full bg-red-500/15 hover:bg-red-500/25 flex items-center justify-center text-red-400 hover:text-red-300 transition-all"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Quick reactions */}
                      <AnimatePresence>
                        {reactingId === msg.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className={`absolute z-20 flex gap-1 p-2 rounded-2xl shadow-xl ${isOwn ? "end-16" : "start-16"}`}
                            style={{ background: "rgba(20,20,40,0.95)", border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(20px)" }}
                          >
                            {QUICK_REACTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                onClick={() => handleQuickReaction(emoji)}
                                className="text-xl hover:scale-130 transition-transform active:scale-90"
                              >
                                {emoji}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* ── Reply bar ─────────────────────────────── */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex items-center gap-3 px-4 py-2.5 flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.06)", borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            <div className="w-1 h-8 rounded-full" style={{ background: themeCtx.theme.accent }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold" style={{ color: themeCtx.theme.accent }}>{replyTo.author}</p>
              <p className="text-white/50 text-xs truncate">{replyTo.content}</p>
            </div>
            <button onClick={() => setReplyTo(null)} className="text-white/40 hover:text-white p-1 transition-colors">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ─────────────────────────────── */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}
      >
        <input
          ref={inputRef}
          data-testid="input-message"
          value={input}
          onChange={handleInputChange}
          onKeyDown={(e) => { if (e.key === "Escape") setReplyTo(null); }}
          placeholder={ws.connected ? t.typeMessage : "جاري الاتصال..."}
          disabled={!ws.connected}
          className="flex-1 text-white placeholder:text-white/30 rounded-2xl px-5 py-3 text-sm outline-none transition-opacity disabled:opacity-50"
          style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.12)" }}
        />
        <motion.button
          data-testid="button-send"
          type="submit"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          disabled={!input.trim() || !ws.connected}
          className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg disabled:opacity-40 flex-shrink-0 transition-all"
          style={{ background: input.trim() ? `linear-gradient(135deg, ${themeCtx.theme.accent}, ${themeCtx.theme.accentHover})` : "rgba(255,255,255,0.1)" }}
        >
          <Send size={18} style={{ color: input.trim() ? themeCtx.theme.accentText : "rgba(255,255,255,0.4)" }} />
        </motion.button>
      </form>
    </div>
  );
}
