import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Heart, MessageCircle, Plus, Trash2, Loader2, Send, X, ImagePlus } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Moment, Comment } from "@shared/schema";

function useMoments() {
  return useQuery<Moment[]>({
    queryKey: ["/api/moments"],
    queryFn: async () => { const r = await fetch("/api/moments"); if (!r.ok) throw new Error("Failed"); return r.json(); },
  });
}
function useCreateMoment() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (data: { title: string; description?: string; author: string; imageUrl?: string }) => {
      const r = await fetch("/api/moments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/moments"] }); toast({ title: "📸", description: "تمت إضافة اللحظة!" }); },
  });
}
function useLikeMoment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, author }: { id: number; author: string }) => {
      const r = await fetch(`/api/moments/${id}/like`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author }) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
}
function useDeleteMoment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => { await fetch(`/api/moments/${id}`, { method: "DELETE" }); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
}
function useComments(momentId: number) {
  return useQuery<Comment[]>({
    queryKey: ["/api/moments", momentId, "comments"],
    queryFn: async () => { const r = await fetch(`/api/moments/${momentId}/comments`); if (!r.ok) throw new Error("Failed"); return r.json(); },
  });
}
function useCreateComment(momentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { content: string; author: string }) => {
      const r = await fetch(`/api/moments/${momentId}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, momentId }) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments", momentId, "comments"] }),
  });
}

function MomentCard({ moment }: { moment: Moment }) {
  const { t } = useLang();
  const { user } = useAuth();
  const myName = user?.username || "أنا";
  const like = useLikeMoment();
  const del = useDeleteMoment();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const { data: comments } = useComments(moment.id);
  const createComment = useCreateComment(moment.id);
  const likes = moment.likes ?? [];
  const isLiked = likes.includes(myName);
  const isOwn = moment.author === myName;

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    createComment.mutate({ content: commentText, author: myName });
    setCommentText("");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl overflow-hidden shadow-lg">
      {/* Image */}
      {moment.imageUrl && (
        <div className="w-full aspect-square overflow-hidden bg-gray-100">
          <img src={moment.imageUrl} alt={moment.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }} />
        </div>
      )}

      <div className="p-4">
        {/* Author row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-sm font-bold">
              {(moment.author || "م")[0].toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-gray-800 text-sm">{moment.author}</p>
              <p className="text-xs text-gray-400">{moment.createdAt ? new Date(moment.createdAt).toLocaleDateString("ar-SA") : ""}</p>
            </div>
          </div>
          {isOwn && (
            <button onClick={() => del.mutate(moment.id)} className="text-red-300 hover:text-red-500 p-1 transition-colors">
              <Trash2 size={15} />
            </button>
          )}
        </div>

        <h3 className="font-bold text-gray-800 mb-1">{moment.title}</h3>
        {moment.description && <p className="text-gray-500 text-sm mb-3 leading-relaxed">{moment.description}</p>}

        {/* Actions */}
        <div className="flex items-center gap-5 py-2 border-t border-gray-100">
          <motion.button whileTap={{ scale: 1.3 }} onClick={() => like.mutate({ id: moment.id, author: myName })}
            className={`flex items-center gap-1.5 text-sm font-medium transition-all ${isLiked ? "text-red-500" : "text-gray-400 hover:text-red-400"}`}>
            <Heart size={20} className={isLiked ? "fill-red-500" : ""} />
            <span>{likes.length}</span>
          </motion.button>
          <button onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1.5 text-sm transition-all ${showComments ? "text-blue-500" : "text-gray-400 hover:text-blue-400"}`}>
            <MessageCircle size={20} />
            <span>{comments?.length ?? 0}</span>
          </button>
        </div>

        {/* Comments */}
        <AnimatePresence>
          {showComments && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="pt-2 space-y-1.5 max-h-48 overflow-y-auto">
                {comments?.length === 0 && <p className="text-xs text-gray-400 text-center py-2">لا تعليقات بعد</p>}
                {comments?.map(c => (
                  <div key={c.id} className="flex gap-2 text-sm items-start">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-300 to-pink-300 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5">
                      {(c.author || "م")[0].toUpperCase()}
                    </div>
                    <div>
                      <span className="font-bold text-gray-700 text-xs">{c.author} </span>
                      <span className="text-gray-600 text-xs">{c.content}</span>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleComment} className="flex gap-2 mt-3">
                <input value={commentText} onChange={e => setCommentText(e.target.value)} placeholder={t.addComment}
                  className="flex-1 text-xs border border-gray-200 rounded-full px-3 py-2 outline-none focus:border-purple-400 bg-gray-50" />
                <button type="submit" className="text-blue-500 px-3 py-1.5 hover:text-blue-700">
                  <Send size={15} />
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
  const { t } = useLang();
  const { user } = useAuth();
  const myName = user?.username || "أنا";
  const { data: moments, isLoading } = useMoments();
  const create = useCreateMoment();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File, maxPx = 1080, quality = 0.82): Promise<string> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxPx || height > maxPx) {
          if (width > height) { height = Math.round((height * maxPx) / width); width = maxPx; }
          else { width = Math.round((width * maxPx) / height); height = maxPx; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = objectUrl;
    });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      setImagePreview(dataUrl);
      const r = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await r.json();
      if (r.ok) setImageUrl(data.url);
    } catch {
      // ignore
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    create.mutate({ title, description: desc, author: myName, imageUrl: imageUrl || undefined });
    setTitle(""); setDesc(""); setImageUrl(""); setImagePreview(""); setShowForm(false);
  };

  return (
    <div className="p-5 max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Camera className="text-gold" size={26} />
            <h1 className="text-2xl font-bold text-gold">{t.beautifulMoments}</h1>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setShowForm(!showForm)}
            className="bg-gold text-blue-900 p-3 rounded-full font-bold shadow-lg hover:bg-yellow-400 transition-all">
            {showForm ? <X size={18} /> : <Plus size={18} />}
          </motion.button>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="glass rounded-2xl p-5 mb-5 overflow-hidden space-y-3">
              {/* Image upload */}
              <div
                onClick={() => fileRef.current?.click()}
                className="w-full h-40 rounded-xl border-2 border-dashed border-white/30 flex flex-col items-center justify-center cursor-pointer hover:border-gold transition-colors overflow-hidden relative"
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <div className="text-center text-white/50">
                    <ImagePlus size={32} className="mx-auto mb-2" />
                    <p className="text-sm">انقر لرفع صورة</p>
                    {uploading && <p className="text-xs text-gold mt-1">جارٍ الرفع...</p>}
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Loader2 className="animate-spin text-gold" size={28} />
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

              <input value={title} onChange={e => setTitle(e.target.value)} placeholder={t.momentTitle}
                className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none" />
              <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder={t.momentDesc} rows={2}
                className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none resize-none" />
              <button type="submit" disabled={create.isPending || !title.trim() || uploading}
                className="w-full bg-gold text-blue-900 font-bold py-3 rounded-xl hover:bg-yellow-400 transition-all disabled:opacity-50">
                {create.isPending ? "جارٍ الحفظ..." : t.saveMoment}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Moments feed */}
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gold" size={32} /></div>
        ) : moments?.length === 0 ? (
          <div className="text-center py-12">
            <Camera size={48} className="text-white/20 mx-auto mb-3" />
            <p className="text-white/40">{t.noMoments}</p>
          </div>
        ) : (
          <div className="space-y-5">
            {moments?.map(m => <MomentCard key={m.id} moment={m} />)}
          </div>
        )}
      </motion.div>
    </div>
  );
}
