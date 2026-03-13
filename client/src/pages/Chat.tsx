import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageCircle, Loader2, Reply, Trash2, X } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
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
    refetchInterval: 2500,
  });
}

function useCreateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { content: string; author: string; isMe: boolean; replyToId?: number; replyToContent?: string; replyToAuthor?: string }) => {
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

interface ReplyData {
  id: number;
  content: string;
  author: string;
}

export default function Chat() {
  const { t } = useLang();
  const { user } = useAuth();
  const { data: messages, isLoading } = useMessages();
  const create = useCreateMessage();
  const delMsg = useDeleteMessage();
  const [input, setInput] = useState("");
  const [replyTo, setReplyTo] = useState<ReplyData | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const myName = user?.username || "أنا";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    create.mutate({
      content: input,
      author: myName,
      isMe: true,
      replyToId: replyTo?.id,
      replyToContent: replyTo?.content,
      replyToAuthor: replyTo?.author,
    });
    setInput("");
    setReplyTo(null);
  };

  const handleReply = (msg: Message) => {
    setReplyTo({ id: msg.id, content: msg.content, author: msg.author || "" });
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)" }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-white/10 bg-black/20 backdrop-blur-sm flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-300 flex items-center justify-center">
          <MessageCircle size={18} className="text-blue-900" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base">{t.privateChat}</h1>
          <p className="text-xs text-white/40">زكريا & إخلاص 💙 · {t.appName}</p>
        </div>
        {myName && (
          <div className="mr-auto flex items-center gap-2 bg-white/10 rounded-full px-3 py-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-white/70 text-xs">{myName}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="animate-spin text-gold" size={32} />
          </div>
        ) : messages?.length === 0 ? (
          <div className="text-center text-white/30 mt-20 text-lg">{t.noMessages}</div>
        ) : (
          <AnimatePresence initial={false}>
            {messages?.map((msg) => {
              const isOwn = msg.author === myName;
              const isDeleted = msg.deleted;
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-end gap-2 group ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                  onMouseEnter={() => setHoveredId(msg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Avatar */}
                  {!isOwn && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {(msg.author || "م")[0].toUpperCase()}
                    </div>
                  )}

                  <div className={`flex flex-col max-w-[72%] ${isOwn ? "items-end" : "items-start"}`}>
                    {/* Author name for others */}
                    {!isOwn && !isDeleted && (
                      <span className="text-xs text-white/40 mb-1 mx-1">{msg.author}</span>
                    )}

                    {/* Reply preview */}
                    {msg.replyToContent && !isDeleted && (
                      <div className={`text-xs mb-1 px-3 py-1.5 rounded-xl border-s-2 border-gold/60 bg-white/5 max-w-full ${isOwn ? "text-right" : "text-left"}`}>
                        <span className="text-gold/80 font-semibold">{msg.replyToAuthor}: </span>
                        <span className="text-white/50 truncate">{msg.replyToContent}</span>
                      </div>
                    )}

                    {/* Bubble */}
                    <div className={`relative px-4 py-2.5 rounded-2xl shadow text-sm leading-relaxed
                      ${isOwn
                        ? "bg-gold text-blue-900 font-medium rounded-br-sm"
                        : "bg-white/15 text-white rounded-bl-sm backdrop-blur-sm"
                      }
                      ${isDeleted ? "opacity-50 italic" : ""}
                    `}>
                      {msg.content}
                      <span className={`text-[10px] block mt-0.5 opacity-60 ${isOwn ? "text-blue-900/70" : "text-white/40"}`}>
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  {!isDeleted && hoveredId === msg.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`flex gap-1 mb-1 ${isOwn ? "flex-row-reverse mr-1" : "ml-1"}`}
                    >
                      <button onClick={() => handleReply(msg)} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all" title="رد">
                        <Reply size={13} />
                      </button>
                      {isOwn && (
                        <button onClick={() => delMsg.mutate(msg.id)} className="w-7 h-7 rounded-full bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-400 hover:text-red-300 transition-all" title="حذف">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Reply bar */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex items-center gap-3 px-4 py-2 bg-white/10 border-t border-white/10 text-sm"
          >
            <div className="flex-1 border-s-2 border-gold ps-2">
              <span className="text-gold text-xs font-bold">{replyTo.author}</span>
              <p className="text-white/60 truncate text-xs">{replyTo.content}</p>
            </div>
            <button onClick={() => setReplyTo(null)} className="text-white/40 hover:text-white">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-3 p-4 border-t border-white/10 bg-black/20 backdrop-blur-sm flex-shrink-0">
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={t.typeMessage}
          className="flex-1 bg-white/10 text-white placeholder:text-white/30 rounded-2xl px-5 py-3 border border-white/20 focus:border-gold outline-none transition-all text-sm"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={create.isPending || !input.trim()}
          className="bg-gold text-blue-900 p-3.5 rounded-2xl font-bold hover:bg-yellow-400 transition-all disabled:opacity-50 flex-shrink-0"
        >
          <Send size={18} />
        </motion.button>
      </form>
    </div>
  );
}
