import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Heart, MessageCircle, Plus, Trash2, Loader2, Send, X } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Moment, Comment } from "@shared/schema";

function useMoments() {
  return useQuery<Moment[]>({
    queryKey: ["/api/moments"],
    queryFn: async () => {
      const r = await fetch("/api/moments");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
}

function useCreateMoment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: { title: string; description?: string; author: string; imageUrl?: string }) => {
      const r = await fetch("/api/moments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/moments"] });
      toast({ title: "📸", description: "تمت إضافة اللحظة!" });
    },
  });
}

function useLikeMoment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, author }: { id: number; author: string }) => {
      const r = await fetch(`/api/moments/${id}/like`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
}

function useDeleteMoment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/moments/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
}

function useComments(momentId: number) {
  return useQuery<Comment[]>({
    queryKey: ["/api/moments", momentId, "comments"],
    queryFn: async () => {
      const r = await fetch(`/api/moments/${momentId}/comments`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
}

function useCreateComment(momentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { content: string; author: string }) => {
      const r = await fetch(`/api/moments/${momentId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, momentId }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments", momentId, "comments"] }),
  });
}

function MomentCard({ moment }: { moment: Moment }) {
  const { t, displayName } = useLang();
  const like = useLikeMoment();
  const del = useDeleteMoment();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const { data: comments } = useComments(moment.id);
  const createComment = useCreateComment(moment.id);

  const likes = moment.likes ?? [];
  const isLiked = likes.includes(displayName);

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    createComment.mutate({ content: commentText, author: displayName || "مجهول" });
    setCommentText("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      {moment.imageUrl && (
        <div className="w-full aspect-square bg-gray-100 overflow-hidden">
          <img
            src={moment.imageUrl}
            alt={moment.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-sm font-bold">
              {(moment.author || "م")[0]}
            </div>
            <div>
              <p className="font-bold text-gray-800 text-sm">{moment.author || "مجهول"}</p>
              <p className="text-xs text-gray-400">{moment.createdAt ? new Date(moment.createdAt).toLocaleDateString("ar-SA") : ""}</p>
            </div>
          </div>
          <button onClick={() => del.mutate(moment.id)} className="text-red-400 hover:text-red-600 p-1">
            <Trash2 size={16} />
          </button>
        </div>

        <h3 className="font-bold text-gray-800 text-base mb-1">{moment.title}</h3>
        {moment.description && <p className="text-gray-600 text-sm mb-3">{moment.description}</p>}

        <div className="flex items-center gap-4 py-2 border-t border-gray-100">
          <button
            onClick={() => like.mutate({ id: moment.id, author: displayName || "مجهول" })}
            className={`flex items-center gap-1.5 text-sm font-medium transition-all ${isLiked ? "text-red-500" : "text-gray-500 hover:text-red-400"}`}
          >
            <Heart size={18} className={isLiked ? "fill-red-500" : ""} />
            <span>{likes.length}</span>
          </button>
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-500 transition-all"
          >
            <MessageCircle size={18} />
            <span>{comments?.length ?? 0}</span>
          </button>
        </div>

        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2 space-y-2 max-h-40 overflow-y-auto">
                {comments?.map((c) => (
                  <div key={c.id} className="flex gap-2 text-sm">
                    <span className="font-bold text-gray-700">{c.author}:</span>
                    <span className="text-gray-600">{c.content}</span>
                  </div>
                ))}
              </div>
              <form onSubmit={handleComment} className="flex gap-2 mt-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={t.addComment}
                  className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-purple-400"
                />
                <button type="submit" className="text-blue-500 p-2">
                  <Send size={16} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function Moments() {
  const { t, displayName } = useLang();
  const { data: moments, isLoading } = useMoments();
  const create = useCreateMoment();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    create.mutate({ title, description: desc, author: displayName || "مجهول", imageUrl: imageUrl || undefined });
    setTitle(""); setDesc(""); setImageUrl(""); setShowForm(false);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Camera className="text-gold" size={28} />
            <h1 className="text-3xl font-bold text-gold">{t.beautifulMoments}</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(!showForm)}
            className="bg-gold text-blue-900 p-3 rounded-full font-bold hover:bg-yellow-400 transition-all shadow-lg"
          >
            {showForm ? <X size={20} /> : <Plus size={20} />}
          </motion.button>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit}
              className="glass rounded-2xl p-5 mb-6 overflow-hidden"
            >
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.momentTitle}
                className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none mb-3"
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder={t.momentDesc}
                rows={3}
                className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none mb-3 resize-none"
              />
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder={t.imageUrl}
                className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none mb-3"
              />
              <button
                type="submit"
                disabled={create.isPending || !title.trim()}
                className="w-full bg-gold text-blue-900 font-bold py-3 rounded-xl hover:bg-yellow-400 transition-all disabled:opacity-50"
              >
                {create.isPending ? "..." : t.saveMoment}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gold" size={32} /></div>
        ) : moments?.length === 0 ? (
          <p className="text-center text-white/50 py-10">{t.noMoments}</p>
        ) : (
          <div className="space-y-6">
            {moments?.map((m) => <MomentCard key={m.id} moment={m} />)}
          </div>
        )}
      </motion.div>
    </div>
  );
}
