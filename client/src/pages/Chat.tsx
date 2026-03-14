import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, Reply, Trash2, X, Heart, Smile } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Message } from "@shared/schema";

function useMessages() {
  return useQuery<Message[]>({
    queryKey: ["/api/messages"],
    queryFn: async () => {
      const r = await fetch("/api/messages");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    refetchInterval: 3000,
  });
}

function useCreateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      content: string; author: string; isMe: boolean;
      replyToId?: number; replyToContent?: string; replyToAuthor?: string;
    }) => {
      const r = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/messages"] }),
  });
}

function useDeleteMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/messages/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/messages"] }),
  });
}

interface ReplyData { id: number; content: string; author: string; }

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

export default function Chat() {
  const { t } = useLang();
  const { user } = useAuth();
  const themeCtx = useTheme();
  const { data: messages, isLoading } = useMessages();
  const create = useCreateMessage();
  const delMsg = useDeleteMessage();
  const [input, setInput] = useState("");
  const [replyTo, setReplyTo] = useState<ReplyData | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [reactingId, setReactingId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const myName = user?.username || "أنا";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    create.mutate({
      content: text,
      author: myName,
      isMe: true,
      replyToId: replyTo?.id,
      replyToContent: replyTo?.content,
      replyToAuthor: replyTo?.author,
    });
    setInput("");
    setReplyTo(null);
  };

  const handleQuickReaction = (emoji: string) => {
    create.mutate({ content: emoji, author: myName, isMe: true });
    setReactingId(null);
  };

  // Group messages by date
  const grouped: { date: string; messages: Message[] }[] = [];
  messages?.forEach((msg) => {
    const label = dateSeparator(msg.createdAt);
    const last = grouped[grouped.length - 1];
    if (!last || last.date !== label) grouped.push({ date: label, messages: [msg] });
    else last.messages.push(msg);
  });

  return (
    <div className="flex flex-col" style={{ height: "calc(100dvh - 116px)" }}>

      {/* ── Chat Header ─────────────────────────── */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        {/* Partner avatar */}
        <div className="relative">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-400 via-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-base shadow-lg" style={{ boxShadow: `0 0 15px ${themeCtx.theme.accent}44` }}>
            💑
          </div>
          <div className="absolute bottom-0 end-0 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-black/30 shadow-md" />
        </div>
        <div className="flex-1">
          <p className="text-white font-black text-base leading-tight">زكريا & إخلاص 💙</p>
          <p className="text-green-400 text-xs font-medium">متصل الآن · {t.appName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Heart size={18} className="fill-red-500 text-red-500" style={{ filter: "drop-shadow(0 0 6px rgba(239,68,68,0.6))" }} />
        </div>
      </div>

      {/* ── Messages area ────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
        style={{ background: "rgba(0,0,0,0.10)" }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 size={28} className="animate-spin text-white/40" />
          </div>
        ) : messages?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="text-5xl">💬</div>
            <p className="text-white/35 text-sm">{t.noMessages}</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {grouped.map(({ date, messages: grpMsgs }) => (
              <div key={date}>
                {/* Date separator */}
                <div className="flex items-center justify-center my-4">
                  <div className="bg-black/30 backdrop-blur-sm text-white/40 text-xs px-3 py-1 rounded-full border border-white/8">
                    {date}
                  </div>
                </div>

                {grpMsgs.map((msg) => {
                  const isOwn = msg.author === myName;
                  const isDeleted = msg.deleted;
                  const isHovered = hoveredId === msg.id;

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", damping: 25 }}
                      className={`flex items-end gap-2 mb-1.5 group ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                      onMouseEnter={() => setHoveredId(msg.id)}
                      onMouseLeave={() => { setHoveredId(null); if (reactingId === msg.id) setReactingId(null); }}
                    >
                      {/* Avatar */}
                      {!isOwn && (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-black flex-shrink-0 mb-1 shadow">
                          {(msg.author || "م")[0].toUpperCase()}
                        </div>
                      )}

                      <div className={`flex flex-col max-w-[72%] ${isOwn ? "items-end" : "items-start"}`}>
                        {/* Sender name (other) */}
                        {!isOwn && !isDeleted && (
                          <span className="text-white/40 text-[11px] mb-0.5 ms-1">{msg.author}</span>
                        )}

                        {/* Reply preview */}
                        {msg.replyToContent && !isDeleted && (
                          <div className={`text-xs mb-1 px-3 py-2 rounded-xl max-w-full border-s-2 ${isOwn ? "bg-white/8 border-gold" : "bg-white/8 border-purple-400"}`}>
                            <span className="font-bold" style={{ color: isOwn ? themeCtx.theme.accent : "#c084fc" }}>{msg.replyToAuthor}</span>
                            <p className="text-white/50 truncate mt-0.5">{msg.replyToContent}</p>
                          </div>
                        )}

                        {/* Bubble */}
                        <div
                          className={`relative px-4 py-2.5 shadow-md transition-all ${
                            isOwn
                              ? "rounded-2xl rounded-br-sm"
                              : "rounded-2xl rounded-bl-sm"
                          } ${isDeleted ? "opacity-50 italic" : ""}`}
                          style={
                            isOwn
                              ? { background: themeCtx.theme.isAnimated
                                  ? "linear-gradient(135deg, rgba(255,215,0,0.85), rgba(255,170,0,0.9))"
                                  : `${themeCtx.theme.accent}E0`,
                                color: themeCtx.theme.accentText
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
                              <span className="text-[10px] opacity-60">✓✓</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Hover actions */}
                      <AnimatePresence>
                        {!isDeleted && isHovered && (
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
                                onClick={() => delMsg.mutate(msg.id)}
                                className="w-7 h-7 rounded-full bg-red-500/15 hover:bg-red-500/25 flex items-center justify-center text-red-400 hover:text-red-300 transition-all"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Quick reactions picker */}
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

      {/* ── Reply bar ────────────────────────────── */}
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

      {/* ── Input bar ────────────────────────────── */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={t.typeMessage}
          className="flex-1 text-white placeholder:text-white/30 rounded-2xl px-5 py-3 text-sm outline-none"
          style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.12)" }}
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          disabled={create.isPending || !input.trim()}
          className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg disabled:opacity-40 flex-shrink-0 transition-all"
          style={{ background: input.trim() ? `linear-gradient(135deg, ${themeCtx.theme.accent}, ${themeCtx.theme.accentHover})` : "rgba(255,255,255,0.1)" }}
        >
          <Send size={18} style={{ color: input.trim() ? themeCtx.theme.accentText : "rgba(255,255,255,0.4)" }} />
        </motion.button>
      </form>
    </div>
  );
}
