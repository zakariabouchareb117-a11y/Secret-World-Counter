import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Star, Check, Loader2, Sparkles } from "lucide-react";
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
      toast({ title: "✨ أمنية جديدة!", description: "تمت الإضافة بنجاح" });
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
    create.mutate({ content, author: displayName, completed: false });
    setContent("");
  };

  const completed = wishes?.filter(w => w.completed) ?? [];
  const pending = wishes?.filter(w => !w.completed) ?? [];

  const completionPct = wishes?.length ? Math.round((completed.length / wishes.length) * 100) : 0;

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-6"
      >
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Star size={22} className="text-white fill-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">{t.ourWishes}</h1>
          <p className="text-white/40 text-xs">{completed.length} من {wishes?.length ?? 0} تحققت ✨</p>
        </div>
      </motion.div>

      {/* Progress bar */}
      {(wishes?.length ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          className="glass-strong rounded-2xl p-4 mb-6"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/60 text-xs font-semibold">تقدم الأمنيات</span>
            <span className="text-gold font-black text-sm">{completionPct}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 shadow-sm"
            />
          </div>
        </motion.div>
      )}

      {/* Add wish form */}
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="glass-strong rounded-2xl p-4 mb-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/8 to-transparent pointer-events-none" />
        <div className="flex gap-3 relative">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.wishPlaceholder}
            className="flex-1 bg-white/8 text-white placeholder:text-white/30 rounded-xl px-4 py-3 border border-white/15 outline-none transition-all text-sm"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={create.isPending || !content.trim()}
            className="flex items-center gap-2 font-bold px-5 py-3 rounded-xl transition-all disabled:opacity-40 shadow-lg flex-shrink-0"
            style={{ backgroundColor: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
          >
            {create.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={18} />}
          </motion.button>
        </div>
      </motion.form>

      {/* Wishes list */}
      {isLoading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="animate-spin text-gold" size={32} />
        </div>
      ) : wishes?.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <div className="text-5xl mb-3">🌟</div>
          <p className="text-white/40">{t.noWishes}</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {[...pending, ...completed].map((wish, i) => (
              <motion.div
                key={wish.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.04, type: "spring", bounce: 0.2 }}
                whileHover={{ y: -2 }}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all group relative overflow-hidden ${
                  wish.completed
                    ? "border-green-500/25 bg-green-500/8"
                    : "glass-strong border-white/10"
                }`}
              >
                {wish.completed && (
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent pointer-events-none" />
                )}

                {/* Toggle button */}
                <motion.button
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => toggle.mutate(wish.id)}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all flex-shrink-0 shadow-md ${
                    wish.completed
                      ? "bg-gradient-to-br from-green-400 to-green-600 border-green-500 text-white"
                      : "bg-white/8 border-white/25 hover:border-gold hover:bg-white/15"
                  }`}
                >
                  {wish.completed && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}>
                      <Check size={16} strokeWidth={3} className="text-white" />
                    </motion.div>
                  )}
                </motion.button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium leading-relaxed ${wish.completed ? "line-through text-white/35" : "text-white/85"}`}>
                    {wish.content}
                  </p>
                  <span className="text-white/35 text-xs mt-0.5 block">✍️ {wish.author || "مجهول"}</span>
                </div>

                {/* Completed star */}
                {wish.completed && (
                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                  >
                    <Sparkles className="text-gold flex-shrink-0" size={18} />
                  </motion.div>
                )}

                {/* Delete */}
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => del.mutate(wish.id)}
                  className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 hover:text-red-300 flex items-center justify-center transition-all flex-shrink-0"
                >
                  <Trash2 size={14} />
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
