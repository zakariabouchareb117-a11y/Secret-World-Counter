import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, BookOpen, Loader2, Feather } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Note } from "@shared/schema";

function useNotes() {
  return useQuery<Note[]>({
    queryKey: ["/api/notes"],
    queryFn: async () => {
      const r = await fetch("/api/notes");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
}

function useCreateNote() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: { content: string; author: string }) => {
      const r = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({ title: "✅ تم الحفظ", description: "تمت إضافة الملاحظة" });
    },
  });
}

function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/notes/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/notes"] }),
  });
}

const ACCENT_COLORS = [
  "from-purple-400 to-purple-600",
  "from-pink-400 to-rose-500",
  "from-blue-400 to-blue-600",
  "from-amber-400 to-orange-500",
];

export default function Notes() {
  const { t } = useLang();
  const { user } = useAuth();
  const displayName = user?.username || "مجهول";
  const { data: notes, isLoading } = useNotes();
  const create = useCreateNote();
  const del = useDeleteNote();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    create.mutate({ content, author: displayName });
    setContent("");
  };

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-6"
      >
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
          <BookOpen size={22} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">{t.privateNotes}</h1>
          <p className="text-white/40 text-xs">{notes?.length ?? 0} ملاحظة</p>
        </div>
      </motion.div>

      {/* Add note form */}
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="glass-strong rounded-2xl p-5 mb-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/8 to-transparent pointer-events-none" />
        <div className="flex items-center gap-2 mb-3">
          <Feather size={16} className="text-purple-400" />
          <span className="text-white/60 text-sm font-medium">أضف ملاحظة جديدة</span>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t.writeNote}
          rows={4}
          className="w-full bg-white/8 text-white placeholder:text-white/30 rounded-xl p-4 border border-white/15 outline-none transition-all resize-none text-sm leading-relaxed"
          style={{ fontFamily: "'Cairo', sans-serif" }}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-white/30 text-xs">{content.length} حرف</span>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={create.isPending || !content.trim()}
            className="flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl transition-all disabled:opacity-40 shadow-lg"
            style={{ backgroundColor: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
          >
            {create.isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {t.addNote}
          </motion.button>
        </div>
      </motion.form>

      {/* Notes list */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-14">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-gold" size={32} />
              <span className="text-white/40 text-sm">جاري التحميل...</span>
            </div>
          </div>
        ) : notes?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="text-5xl mb-3">📝</div>
            <p className="text-white/40">{t.noNotes}</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {notes?.map((note, i) => {
              const grad = ACCENT_COLORS[i % ACCENT_COLORS.length];
              return (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  transition={{ delay: i * 0.04, type: "spring", bounce: 0.2 }}
                  whileHover={{ y: -2 }}
                  className="glass-strong rounded-2xl p-5 group relative overflow-hidden"
                >
                  {/* Colored left bar */}
                  <div className={`absolute start-0 top-0 bottom-0 w-1 bg-gradient-to-b ${grad} rounded-full`} />

                  <p className="text-white/90 whitespace-pre-wrap text-sm leading-relaxed ps-3">{note.content}</p>

                  <div className="flex items-center justify-between mt-4 ps-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center text-white text-xs font-black shadow-md`}>
                        {(note.author || "م")[0].toUpperCase()}
                      </div>
                      <div>
                        <span className="text-white/60 text-xs font-semibold">{note.author || "مجهول"}</span>
                        {note.createdAt && (
                          <span className="text-white/30 text-xs ms-2">
                            · {new Date(note.createdAt).toLocaleDateString("ar-SA")}
                          </span>
                        )}
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => del.mutate(note.id)}
                      className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 hover:text-red-300 flex items-center justify-center transition-all"
                    >
                      <Trash2 size={15} />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
