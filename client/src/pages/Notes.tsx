import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, BookOpen, Loader2 } from "lucide-react";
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
      toast({ title: "✅", description: "تم الحفظ" });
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
    create.mutate({ content, author: displayName || "مجهول" });
    setContent("");
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-6">
          <BookOpen className="text-gold" size={28} />
          <h1 className="text-3xl font-bold text-gold">{t.privateNotes}</h1>
        </div>

        {/* Add note form */}
        <form onSubmit={handleSubmit} className="glass rounded-2xl p-5 mb-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.writeNote}
            rows={4}
            className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl p-4 border border-white/20 focus:border-gold outline-none transition-all resize-none"
          />
          <button
            type="submit"
            disabled={create.isPending || !content.trim()}
            className="mt-3 flex items-center gap-2 bg-gold text-blue-900 font-bold px-5 py-2.5 rounded-xl hover:bg-yellow-400 transition-all disabled:opacity-50"
          >
            <Plus size={18} />
            {t.addNote}
          </button>
        </form>

        {/* Notes list */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gold" size={32} /></div>
          ) : notes?.length === 0 ? (
            <p className="text-center text-white/50 py-10">{t.noNotes}</p>
          ) : (
            <AnimatePresence>
              {notes?.map((note, i) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-5 rounded-2xl border-r-4 border-purple-400 group"
                >
                  <p className="text-gray-700 whitespace-pre-wrap text-base leading-relaxed">{note.content}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>✍️ {note.author || "مجهول"}</span>
                      <span>·</span>
                      <span>{note.createdAt ? new Date(note.createdAt).toLocaleDateString("ar-SA") : ""}</span>
                    </div>
                    <button
                      onClick={() => del.mutate(note.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all p-1"
                      title={t.delete}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
}
