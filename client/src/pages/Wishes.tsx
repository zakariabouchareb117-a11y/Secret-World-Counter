import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Star, Check, Loader2 } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Wish } from "@shared/schema";

function useWishes() {
  return useQuery<Wish[]>({
    queryKey: ["/api/wishes"],
    queryFn: async () => {
      const r = await fetch("/api/wishes");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
}

function useCreateWish() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: { content: string; author: string; completed: boolean }) => {
      const r = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/wishes"] });
      toast({ title: "✨", description: "أُضيفت الأمنية!" });
    },
  });
}

function useToggleWish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`/api/wishes/${id}/toggle`, { method: "PATCH" });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/wishes"] }),
  });
}

function useDeleteWish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/wishes/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/wishes"] }),
  });
}

export default function Wishes() {
  const { t } = useLang();
  const { user } = useAuth();
  const displayName = user?.username || "مجهول";
  const { data: wishes, isLoading } = useWishes();
  const create = useCreateWish();
  const toggle = useToggleWish();
  const del = useDeleteWish();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    create.mutate({ content, author: displayName || "مجهول", completed: false });
    setContent("");
  };

  const completed = wishes?.filter(w => w.completed) ?? [];
  const pending = wishes?.filter(w => !w.completed) ?? [];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-6">
          <Star className="text-gold fill-gold" size={28} />
          <h1 className="text-3xl font-bold text-gold">{t.ourWishes}</h1>
          <span className="text-white/50 text-sm">({completed.length}/{(wishes?.length ?? 0)})</span>
        </div>

        {/* Add wish form */}
        <form onSubmit={handleSubmit} className="glass rounded-2xl p-5 mb-6 flex gap-3">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.wishPlaceholder}
            className="flex-1 bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none transition-all"
          />
          <button
            type="submit"
            disabled={create.isPending || !content.trim()}
            className="flex items-center gap-2 bg-gold text-blue-900 font-bold px-5 py-3 rounded-xl hover:bg-yellow-400 transition-all disabled:opacity-50"
          >
            <Plus size={18} />
          </button>
        </form>

        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gold" size={32} /></div>
        ) : wishes?.length === 0 ? (
          <p className="text-center text-white/50 py-10">{t.noWishes}</p>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {[...pending, ...completed].map((wish, i) => (
                <motion.div
                  key={wish.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-center gap-4 p-4 rounded-2xl border transition-all group ${
                    wish.completed
                      ? "bg-green-50/10 border-green-500/30"
                      : "glass-card border-gray-100"
                  }`}
                >
                  <button
                    onClick={() => toggle.mutate(wish.id)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all flex-shrink-0 ${
                      wish.completed
                        ? "bg-green-500 border-green-500 text-white"
                        : "bg-white border-gray-300 hover:border-gold"
                    }`}
                  >
                    {wish.completed && <Check size={16} strokeWidth={3} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-base ${wish.completed ? "line-through text-gray-400" : "text-gray-700"}`}>
                      {wish.content}
                    </p>
                    <span className="text-xs text-gray-400">✍️ {wish.author || "مجهول"}</span>
                  </div>
                  {wish.completed && <Star className="text-gold fill-gold animate-pulse flex-shrink-0" size={18} />}
                  <button
                    onClick={() => del.mutate(wish.id)}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all p-1 flex-shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}
