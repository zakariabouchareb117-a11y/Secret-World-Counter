import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageCircle, Loader2 } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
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
    mutationFn: async (data: { content: string; author: string; isMe: boolean }) => {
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

export default function Chat() {
  const { t, displayName } = useLang();
  const { data: messages, isLoading } = useMessages();
  const create = useCreateMessage();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    create.mutate({ content: input, author: displayName || "مجهول", isMe: true });
    setInput("");
  };

  const myName = displayName || "أنا";

  return (
    <div className="h-screen flex flex-col max-w-2xl mx-auto" style={{ height: "calc(100vh - 60px)" }}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-blue-950/50 backdrop-blur-sm flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold to-yellow-300 flex items-center justify-center">
          <MessageCircle size={20} className="text-blue-900" />
        </div>
        <div>
          <h1 className="font-bold text-white">{t.privateChat}</h1>
          <p className="text-xs text-white/50">زكريا & إخلاص 💙</p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading ? (
          <div className="flex justify-center h-full items-center">
            <Loader2 className="animate-spin text-gold" size={32} />
          </div>
        ) : messages?.length === 0 ? (
          <div className="text-center text-white/40 mt-20 text-lg">{t.noMessages}</div>
        ) : (
          <AnimatePresence initial={false}>
            {messages?.map((msg) => {
              const isOwn = msg.author === myName;
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                >
                  {!isOwn && (
                    <div className="w-7 h-7 rounded-full bg-purple-500 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 self-end">
                      {(msg.author || "م")[0]}
                    </div>
                  )}
                  <div className={`max-w-[75%] ${isOwn ? "items-end" : "items-start"} flex flex-col`}>
                    {!isOwn && (
                      <span className="text-xs text-white/50 mb-1 mx-2">{msg.author}</span>
                    )}
                    <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed
                      ${isOwn
                        ? "bg-gold text-blue-900 font-medium rounded-br-sm"
                        : "bg-white/15 text-white rounded-bl-sm backdrop-blur-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-white/30 mt-1 mx-2">
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex gap-3 p-4 border-t border-white/10 bg-blue-950/50 backdrop-blur-sm flex-shrink-0"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.typeMessage}
          className="flex-1 bg-white/10 text-white placeholder:text-white/40 rounded-2xl px-5 py-3 border border-white/20 focus:border-gold outline-none transition-all"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={create.isPending || !input.trim()}
          className="bg-gold text-blue-900 p-3.5 rounded-2xl font-bold hover:bg-yellow-400 transition-all disabled:opacity-50 flex-shrink-0"
        >
          <Send size={20} />
        </motion.button>
      </form>
    </div>
  );
}
