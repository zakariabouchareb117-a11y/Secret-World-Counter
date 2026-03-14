import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Heart, MessageCircle, Plus, Trash2,
  Loader2, Send, X, ImagePlus, MoreHorizontal, Bookmark
} from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Moment, Comment } from "@shared/schema";

/* ── Hooks ─────────────────────────────────────── */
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
      const r = await fetch("/api/moments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/moments"] });
      toast({ title: "📸 لحظة جديدة!", description: "تمت إضافة اللحظة بنجاح" });
    },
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
      const r = await fetch(`/api/moments/${momentId}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, momentId }) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments", momentId, "comments"] }),
  });
}

/* ── Avatar ring ───────────────────────────────── */
const AVATAR_GRADIENTS = [
  "from-purple-400 via-pink-500 to-rose-500",
  "from-blue-400 via-cyan-400 to-teal-400",
  "from-amber-400 via-orange-400 to-rose-400",
  "from-green-400 via-emerald-400 to-cyan-400",
];

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const idx = name.charCodeAt(0) % AVATAR_GRADIENTS.length;
  const sz = size === "sm" ? "w-7 h-7 text-xs" : size === "lg" ? "w-12 h-12 text-lg" : "w-9 h-9 text-sm";
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[idx]} flex items-center justify-center text-white font-black flex-shrink-0 shadow-md`}>
      {name[0].toUpperCase()}
    </div>
  );
}

/* ── Moment Card (Instagram style) ─────────────── */
function MomentCard({ moment, index }: { moment: Moment; index: number }) {
  const { t } = useLang();
  const { user } = useAuth();
  const myName = user?.username || "أنا";
  const like = useLikeMoment();
  const del = useDeleteMoment();
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [doubleTapHeart, setDoubleTapHeart] = useState(false);
  const { data: comments } = useComments(moment.id);
  const createComment = useCreateComment(moment.id);
  const likes = moment.likes ?? [];
  const isLiked = likes.includes(myName);
  const isOwn = moment.author === myName;
  const lastTap = useRef(0);

  const handleLike = () => {
    like.mutate({ id: moment.id, author: myName });
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 350) {
      if (!isLiked) {
        like.mutate({ id: moment.id, author: myName });
        setDoubleTapHeart(true);
        setTimeout(() => setDoubleTapHeart(false), 900);
      }
    }
    lastTap.current = now;
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    createComment.mutate({ content: commentText, author: myName });
    setCommentText("");
  };

  const timeAgo = (date: string | Date | null) => {
    if (!date) return "";
    const d = new Date(date as string);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return "الآن";
    if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
    return `منذ ${Math.floor(diff / 86400)} يوم`;
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="glass-strong rounded-3xl overflow-hidden"
    >
      {/* ── Post header ── */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Avatar with gradient ring */}
          <div className="relative p-0.5 rounded-full" style={{ background: "linear-gradient(135deg, #FFD700, #FF69B4, #9370DB)" }}>
            <div className="p-0.5 bg-black/30 rounded-full">
              <Avatar name={moment.author || "م"} size="md" />
            </div>
          </div>
          <div>
            <p className="text-white font-bold text-sm">{moment.author || "مجهول"}</p>
            <p className="text-white/40 text-xs">{timeAgo(moment.createdAt)}</p>
          </div>
        </div>
        {isOwn && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-all"
            >
              <MoreHorizontal size={18} />
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute end-0 top-9 z-20 glass-strong rounded-xl overflow-hidden shadow-xl w-36"
                  style={{ border: "1px solid rgba(255,255,255,0.15)" }}
                >
                  <button
                    onClick={() => { del.mutate(moment.id); setShowMenu(false); }}
                    className="flex items-center gap-2 w-full px-4 py-3 text-red-400 hover:bg-red-500/15 transition-all text-sm"
                  >
                    <Trash2 size={15} />
                    {t.delete}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ── Image ── */}
      {moment.imageUrl && (
        <div className="relative w-full select-none" onClick={handleDoubleTap} style={{ cursor: "pointer" }}>
          <img
            src={moment.imageUrl}
            alt={moment.title}
            className="w-full max-h-[500px] object-cover"
            onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }}
          />
          <AnimatePresence>
            {doubleTapHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 1.4, opacity: 1 }}
                exit={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <Heart size={80} className="fill-white text-white drop-shadow-2xl" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Caption ── */}
      <div className="px-4 py-3">
        <p className="text-white font-bold text-sm mb-0.5">{moment.title}</p>
        {moment.description && (
          <p className="text-white/60 text-sm leading-relaxed">{moment.description}</p>
        )}
      </div>

      {/* ── Actions bar ── */}
      <div className="flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-4">
          <motion.button
            whileTap={{ scale: 1.3 }}
            onClick={handleLike}
            className={`flex items-center gap-1.5 transition-all ${isLiked ? "text-red-500" : "text-white/50 hover:text-white/80"}`}
          >
            <Heart size={22} className={isLiked ? "fill-red-500" : ""} />
            <span className="text-sm font-bold">{likes.length > 0 ? likes.length : ""}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 1.2 }}
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1.5 transition-all ${showComments ? "text-blue-400" : "text-white/50 hover:text-white/80"}`}
          >
            <MessageCircle size={22} className={showComments ? "fill-blue-400/30" : ""} />
            <span className="text-sm font-bold">{(comments?.length ?? 0) > 0 ? comments?.length : ""}</span>
          </motion.button>
        </div>

        <Bookmark size={20} className="text-white/30 hover:text-white/70 transition-colors cursor-pointer" />
      </div>

      {/* Likes label */}
      {likes.length > 0 && (
        <div className="px-4 pb-1">
          <span className="text-white/70 text-xs">❤️ {likes.join(" و ")}</span>
        </div>
      )}

      {/* ── Comments ── */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 border-t border-white/8 pt-3 space-y-2 max-h-52 overflow-y-auto">
              {comments?.length === 0 && (
                <p className="text-white/30 text-xs text-center py-2">لا تعليقات بعد — كن أول من يعلّق 💬</p>
              )}
              {comments?.map(c => (
                <div key={c.id} className="flex gap-2 items-start">
                  <Avatar name={c.author || "م"} size="sm" />
                  <div className="bg-white/8 rounded-2xl px-3 py-2 flex-1">
                    <span className="text-white/90 font-bold text-xs">{c.author} </span>
                    <span className="text-white/65 text-xs">{c.content}</span>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleComment} className="flex gap-2 px-4 pb-4 items-center">
              <Avatar name={myName} size="sm" />
              <input
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder={t.addComment}
                className="flex-1 bg-white/8 border border-white/10 text-white placeholder:text-white/30 rounded-2xl px-4 py-2 text-sm outline-none"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="submit"
                disabled={!commentText.trim()}
                className="w-9 h-9 rounded-full flex items-center justify-center disabled:opacity-30 flex-shrink-0 transition-all"
                style={{ background: "var(--theme-accent)" }}
              >
                <Send size={15} style={{ color: "var(--theme-accent-text)" }} />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

/* ── New Post Modal ─────────────────────────────── */
function NewPostModal({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const { user } = useAuth();
  const myName = user?.username || "أنا";
  const create = useCreateMoment();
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
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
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
    } catch { /* ignore */ }
    finally { setUploading(false); }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    create.mutate({ title, description: desc || undefined, author: myName, imageUrl: imageUrl || undefined });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 300 }}
        className="w-full max-w-lg glass-strong rounded-t-3xl md:rounded-3xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.15)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X size={22} />
          </button>
          <h2 className="text-white font-black">لحظة جديدة</h2>
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="submit"
            form="new-moment-form"
            disabled={create.isPending || !title.trim() || uploading}
            className="text-sm font-black px-4 py-1.5 rounded-full disabled:opacity-40 transition-all"
            style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
          >
            {create.isPending ? "..." : "نشر"}
          </motion.button>
        </div>

        <form id="new-moment-form" onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* User preview */}
          <div className="flex items-center gap-3">
            <Avatar name={myName} size="md" />
            <span className="text-white font-semibold text-sm">{myName}</span>
          </div>

          {/* Image picker */}
          <div
            onClick={() => fileRef.current?.click()}
            className="w-full h-52 rounded-2xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-white/40 overflow-hidden relative transition-all"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-white/40">
                <div className="w-14 h-14 rounded-2xl bg-white/8 flex items-center justify-center mx-auto mb-3">
                  <ImagePlus size={26} className="text-white/50" />
                </div>
                <p className="font-semibold text-sm">اضغط لإضافة صورة</p>
                <p className="text-xs mt-1 text-white/25">اختياري</p>
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="flex items-center gap-2 text-white">
                  <Loader2 size={20} className="animate-spin" />
                  <span className="text-sm">جارٍ الرفع...</span>
                </div>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="عنوان اللحظة... ✨"
            className="w-full bg-white/8 border border-white/12 text-white placeholder:text-white/30 rounded-2xl px-4 py-3 text-sm outline-none"
          />
          <textarea
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="اكتب وصفاً... 💙"
            rows={3}
            className="w-full bg-white/8 border border-white/12 text-white placeholder:text-white/30 rounded-2xl px-4 py-3 text-sm outline-none resize-none"
          />
        </form>
      </motion.div>
    </motion.div>
  );
}

/* ── Main Moments Page ──────────────────────────── */
export default function Moments() {
  const { data: moments, isLoading } = useMoments();
  const [showNew, setShowNew] = useState(false);

  return (
    <div className="relative min-h-screen">
      {/* Header */}
      <div
        className="hidden md:flex items-center justify-between px-6 py-4 sticky top-0 z-20"
        style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-3">
          <Camera size={22} className="text-pink-400" />
          <h1 className="text-white font-black text-xl">لحظاتنا</h1>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg"
          style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
        >
          <Plus size={17} /> لحظة جديدة
        </motion.button>
      </div>

      {/* FAB (mobile) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        onClick={() => setShowNew(true)}
        className="md:hidden fixed bottom-24 end-5 z-40 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl"
        style={{
          background: "linear-gradient(135deg, #f472b6, #ec4899)",
          boxShadow: "0 0 25px rgba(236,72,153,0.5), 0 4px 15px rgba(0,0,0,0.4)",
        }}
      >
        <Plus size={26} className="text-white" />
      </motion.button>

      {/* Feed */}
      <div className="max-w-lg mx-auto px-4 py-5 space-y-5">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 size={32} className="animate-spin text-pink-400" />
            <span className="text-white/40 text-sm">جارٍ التحميل...</span>
          </div>
        ) : moments?.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <div className="text-6xl mb-4">📸</div>
            <p className="text-white/50 font-semibold">لا توجد لحظات بعد</p>
            <p className="text-white/25 text-sm mt-1">أضف أولى لحظاتكما معاً 💙</p>
          </motion.div>
        ) : (
          moments?.map((m, i) => <MomentCard key={m.id} moment={m} index={i} />)
        )}
      </div>

      {/* New Post Modal */}
      <AnimatePresence>
        {showNew && <NewPostModal onClose={() => setShowNew(false)} />}
      </AnimatePresence>
    </div>
  );
}
