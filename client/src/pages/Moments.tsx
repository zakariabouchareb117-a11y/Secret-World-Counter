import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Heart, MessageCircle, Plus, Trash2,
  Loader2, Send, X, ImagePlus, MoreHorizontal,
  Bookmark, Grid3x3, LayoutList, MapPin, ChevronLeft, ChevronRight
} from "lucide-react";
import { MomentsSkeleton } from "@/components/Skeleton";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Moment, Comment, Story, SavedMoment } from "@shared/schema";

/* ── helpers ─────────────────────────────────── */
function timeAgo(date: string | Date | null) {
  if (!date) return "";
  const d = new Date(date as string);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "الآن";
  if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
  return `منذ ${Math.floor(diff / 86400)} يوم`;
}

async function compressImage(file: File, maxPx = 1080, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxPx || height > maxPx) {
        if (width > height) { height = Math.round((height * maxPx) / width); width = maxPx; }
        else { width = Math.round((width * maxPx) / height); height = maxPx; }
      }
      const c = document.createElement("canvas");
      c.width = width; c.height = height;
      c.getContext("2d")!.drawImage(img, 0, 0, width, height);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = reject;
    img.src = url;
  });
}

const AVATAR_GRADIENTS = [
  "from-purple-400 via-pink-500 to-rose-500",
  "from-blue-400 via-cyan-400 to-teal-400",
  "from-amber-400 via-orange-400 to-rose-400",
  "from-green-400 via-emerald-400 to-cyan-400",
];

function Avatar({ name, size = "md", url }: { name: string; size?: "sm" | "md" | "lg"; url?: string | null }) {
  const idx = name.charCodeAt(0) % AVATAR_GRADIENTS.length;
  const sz = size === "sm" ? "w-7 h-7 text-xs" : size === "lg" ? "w-12 h-12 text-lg" : "w-9 h-9 text-sm";
  if (url) return <img src={url} alt={name} className={`${sz} rounded-full object-cover flex-shrink-0 shadow-md`} />;
  return (
    <div className={`${sz} rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[idx]} flex items-center justify-center text-white font-black flex-shrink-0 shadow-md`}>
      {name[0].toUpperCase()}
    </div>
  );
}

/* ── Hooks ─────────────────────────────────────── */
function useMoments() {
  return useQuery<Moment[]>({
    queryKey: ["/api/moments"],
    queryFn: async () => { const r = await fetch("/api/moments"); if (!r.ok) throw new Error("Failed"); return r.json(); },
  });
}
function useStories() {
  return useQuery<Story[]>({
    queryKey: ["/api/stories"],
    queryFn: async () => { const r = await fetch("/api/stories"); if (!r.ok) throw new Error("Failed"); return r.json(); },
    refetchInterval: 60_000,
  });
}
function useSavedMoments(username: string) {
  return useQuery<SavedMoment[]>({
    queryKey: ["/api/saved"],
    queryFn: async () => {
      const r = await fetch("/api/saved", { headers: { "x-username": username } });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    enabled: !!username,
  });
}

/* ── Stories Row ──────────────────────────────── */
function StoriesRow({ username }: { username: string }) {
  const { data: stories = [] } = useStories();
  const qc = useQueryClient();
  const [viewing, setViewing] = useState<Story | null>(null);
  const [progress, setProgress] = useState(0);
  const [showAddStory, setShowAddStory] = useState(false);
  const [storyImg, setStoryImg] = useState("");
  const [storyCaption, setStoryCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const markViewed = async (id: number) => {
    await fetch(`/api/stories/${id}/view`, { method: "PATCH", headers: { "x-username": username } });
    qc.invalidateQueries({ queryKey: ["/api/stories"] });
  };

  const openStory = (story: Story) => {
    setViewing(story);
    setProgress(0);
    markViewed(story.id);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(progressRef.current!); setViewing(null); return 0; }
        return p + (100 / 50);
      });
    }, 100);
  };

  const closeStory = () => {
    setViewing(null);
    if (progressRef.current) clearInterval(progressRef.current);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImage(file, 1080, 0.85);
      const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl }) });
      const data = await r.json();
      if (r.ok) setStoryImg(data.url);
    } catch { /**/ } finally { setUploading(false); }
  };

  const submitStory = async () => {
    if (!storyImg) return;
    await fetch("/api/stories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: username, imageUrl: storyImg, caption: storyCaption }),
    });
    qc.invalidateQueries({ queryKey: ["/api/stories"] });
    setShowAddStory(false); setStoryImg(""); setStoryCaption("");
  };

  return (
    <>
      <div className="flex gap-3 px-4 py-3 overflow-x-auto scrollbar-hide">
        {/* Add story button */}
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0" onClick={() => setShowAddStory(true)}>
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center cursor-pointer border-2 border-dashed border-white/30 hover:border-white/60 transition-all relative"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <Plus size={22} className="text-white/50" />
          </div>
          <span className="text-[10px] text-white/40 text-center w-16 truncate">قصتي</span>
        </div>

        {/* Stories */}
        {stories.map(story => {
          const viewed = story.viewedBy?.includes(username);
          return (
            <div key={story.id} className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer" onClick={() => openStory(story)}>
              <div
                className="w-16 h-16 rounded-full p-0.5"
                style={{
                  background: viewed
                    ? "rgba(255,255,255,0.15)"
                    : "linear-gradient(135deg, #f472b6, #8b5cf6, #3b82f6)",
                }}
              >
                <div className="w-full h-full rounded-full overflow-hidden border-2 border-black/40">
                  <img src={story.imageUrl} alt={story.author} className="w-full h-full object-cover" />
                </div>
              </div>
              <span className="text-[10px] text-white/55 text-center w-16 truncate">{story.author}</span>
            </div>
          );
        })}
      </div>

      {/* Story viewer */}
      <AnimatePresence>
        {viewing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col"
            style={{ background: "#000" }}
          >
            {/* Progress bar */}
            <div className="absolute top-0 inset-x-0 z-10 flex px-3 pt-3 gap-1">
              <div className="flex-1 h-0.5 rounded-full bg-white/25 overflow-hidden">
                <motion.div className="h-full bg-white rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {/* Author bar */}
            <div className="absolute top-5 inset-x-0 z-10 flex items-center gap-3 px-4 pt-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-black text-sm">
                {viewing.author[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-white font-bold text-sm">{viewing.author}</p>
                <p className="text-white/50 text-xs">{timeAgo(viewing.createdAt)}</p>
              </div>
              <button onClick={closeStory} className="ms-auto text-white/60 hover:text-white p-2">
                <X size={22} />
              </button>
            </div>

            {/* Image */}
            <img src={viewing.imageUrl} alt="" className="w-full h-full object-cover" onClick={closeStory} />

            {/* Caption */}
            {viewing.caption && (
              <div className="absolute bottom-8 inset-x-0 px-6 text-center">
                <p className="text-white font-semibold text-base drop-shadow-lg">{viewing.caption}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add story modal */}
      <AnimatePresence>
        {showAddStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
            style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
            onClick={e => { if (e.target === e.currentTarget) setShowAddStory(false); }}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              className="w-full max-w-sm glass-strong rounded-t-3xl md:rounded-3xl p-5"
              style={{ border: "1px solid rgba(255,255,255,0.15)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-black">قصة جديدة</h2>
                <button onClick={() => setShowAddStory(false)} className="text-white/50"><X size={20} /></button>
              </div>

              {/* Image picker */}
              <div
                onClick={() => fileRef.current?.click()}
                className="w-full h-48 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer hover:border-white/40 overflow-hidden mb-4 relative"
              >
                {storyImg ? (
                  <img src={storyImg} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-white/40">
                    <Camera size={30} className="mx-auto mb-2" />
                    <p className="text-sm">اختر صورة للقصة</p>
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 size={24} className="animate-spin text-white" />
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

              <input
                value={storyCaption}
                onChange={e => setStoryCaption(e.target.value)}
                placeholder="تعليق على القصة... (اختياري)"
                className="w-full bg-white/8 border border-white/12 text-white placeholder:text-white/30 rounded-2xl px-4 py-3 text-sm outline-none mb-4"
              />

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={submitStory}
                disabled={!storyImg || uploading}
                className="w-full py-3 rounded-2xl font-black text-sm disabled:opacity-40"
                style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
              >
                نشر القصة
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Moment Card ──────────────────────────────── */
function MomentCard({ moment, index, savedIds, username }: {
  moment: Moment; index: number; savedIds: number[]; username: string;
}) {
  const { t } = useLang();
  const qc = useQueryClient();
  const like = useMutation({
    mutationFn: async () => {
      const r = await fetch(`/api/moments/${moment.id}/like`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author: username }) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
  const del = useMutation({
    mutationFn: async () => { await fetch(`/api/moments/${moment.id}`, { method: "DELETE" }); },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments"] }),
  });
  const saveToggle = useMutation({
    mutationFn: async () => {
      const r = await fetch(`/api/saved/${moment.id}`, { method: "POST", headers: { "x-username": username } });
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/saved"] });
    },
  });

  const { data: comments } = useQuery<Comment[]>({
    queryKey: ["/api/moments", moment.id, "comments"],
    queryFn: async () => { const r = await fetch(`/api/moments/${moment.id}/comments`); return r.json(); },
  });
  const createComment = useMutation({
    mutationFn: async (data: { content: string; author: string }) => {
      const r = await fetch(`/api/moments/${moment.id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, momentId: moment.id }) });
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/moments", moment.id, "comments"] }),
  });

  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [doubleTapHeart, setDoubleTapHeart] = useState(false);
  const lastTap = useRef(0);

  const likes = moment.likes ?? [];
  const isLiked = likes.includes(username);
  const isOwn = moment.author === username;
  const isSaved = savedIds.includes(moment.id);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 350) {
      if (!isLiked) { like.mutate(); setDoubleTapHeart(true); setTimeout(() => setDoubleTapHeart(false), 900); }
    }
    lastTap.current = now;
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    createComment.mutate({ content: commentText, author: username });
    setCommentText("");
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="glass-strong rounded-3xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative p-0.5 rounded-full" style={{ background: "linear-gradient(135deg, #FFD700, #FF69B4, #9370DB)" }}>
            <div className="p-0.5 bg-black/30 rounded-full">
              <Avatar name={moment.author || "م"} size="md" />
            </div>
          </div>
          <div>
            <p className="text-white font-bold text-sm">{moment.author || "مجهول"}</p>
            <div className="flex items-center gap-1">
              {moment.location && <><MapPin size={10} className="text-white/40" /><span className="text-white/40 text-xs">{moment.location} · </span></>}
              <span className="text-white/40 text-xs">{timeAgo(moment.createdAt)}</span>
            </div>
          </div>
        </div>
        {isOwn && (
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-all">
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
                    onClick={() => { del.mutate(); setShowMenu(false); }}
                    className="flex items-center gap-2 w-full px-4 py-3 text-red-400 hover:bg-red-500/15 transition-all text-sm"
                  >
                    <Trash2 size={15} /> {t.delete}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Image */}
      {moment.imageUrl && (
        <div className="relative w-full select-none" onClick={handleDoubleTap} style={{ cursor: "pointer" }}>
          <img src={moment.imageUrl} alt={moment.title} className="w-full max-h-[520px] object-cover" onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }} />
          <AnimatePresence>
            {doubleTapHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 1 }} animate={{ scale: 1.4, opacity: 1 }} exit={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <Heart size={80} className="fill-white text-white drop-shadow-2xl" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Actions bar */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="flex items-center gap-4">
          <motion.button whileTap={{ scale: 1.3 }} onClick={() => like.mutate()}
            className={`flex items-center gap-1.5 transition-all ${isLiked ? "text-red-500" : "text-white/50 hover:text-white/80"}`}>
            <Heart size={24} className={isLiked ? "fill-red-500" : ""} />
            <span className="text-sm font-bold">{likes.length > 0 ? likes.length : ""}</span>
          </motion.button>
          <motion.button whileTap={{ scale: 1.2 }} onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1.5 transition-all ${showComments ? "text-blue-400" : "text-white/50 hover:text-white/80"}`}>
            <MessageCircle size={24} className={showComments ? "fill-blue-400/30" : ""} />
            <span className="text-sm font-bold">{(comments?.length ?? 0) > 0 ? comments?.length : ""}</span>
          </motion.button>
        </div>
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => saveToggle.mutate()}
          className={`transition-all ${isSaved ? "text-yellow-400" : "text-white/30 hover:text-white/70"}`}
        >
          <Bookmark size={22} className={isSaved ? "fill-yellow-400" : ""} />
        </motion.button>
      </div>

      {/* Caption */}
      <div className="px-4 pb-2">
        {likes.length > 0 && <p className="text-white/70 text-xs mb-1">❤️ {likes.join(" و ")}</p>}
        <p className="text-white font-bold text-sm">{moment.author} <span className="font-normal text-white/75">{moment.title}</span></p>
        {moment.description && <p className="text-white/55 text-sm mt-0.5">{moment.description}</p>}
      </div>

      {/* Comments toggle */}
      {(comments?.length ?? 0) > 0 && !showComments && (
        <button onClick={() => setShowComments(true)} className="px-4 pb-2 text-white/40 text-xs hover:text-white/60 transition-colors">
          عرض جميع التعليقات ({comments?.length})
        </button>
      )}

      {/* Comments section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 border-t border-white/8 pt-3 space-y-2 max-h-52 overflow-y-auto">
              {comments?.length === 0 && <p className="text-white/30 text-xs text-center py-2">لا تعليقات بعد 💬</p>}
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
              <Avatar name={username} size="sm" />
              <input
                value={commentText} onChange={e => setCommentText(e.target.value)}
                placeholder={t.addComment}
                className="flex-1 bg-white/8 border border-white/10 text-white placeholder:text-white/30 rounded-2xl px-4 py-2 text-sm outline-none"
              />
              <motion.button whileTap={{ scale: 0.9 }} type="submit" disabled={!commentText.trim()}
                className="w-9 h-9 rounded-full flex items-center justify-center disabled:opacity-30 flex-shrink-0"
                style={{ background: "var(--theme-accent)" }}>
                <Send size={15} style={{ color: "var(--theme-accent-text)" }} />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

/* ── Grid Card ──────────────────────────────────── */
function GridCard({ moment, onClick }: { moment: Moment; onClick: () => void }) {
  return (
    <motion.div
      className="relative aspect-square overflow-hidden cursor-pointer group"
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
    >
      {moment.imageUrl ? (
        <img src={moment.imageUrl} alt={moment.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-2" style={{ background: "rgba(255,255,255,0.06)" }}>
          <span className="text-2xl">📝</span>
          <span className="text-white/50 text-xs leading-tight">{moment.title}</span>
        </div>
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
        <div className="flex gap-3 text-white text-xs font-bold">
          <span className="flex items-center gap-1"><Heart size={14} className="fill-white" />{moment.likes?.length ?? 0}</span>
        </div>
      </div>
    </motion.div>
  );
}

/* ── New Post Modal ─────────────────────────────── */
function NewPostModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const myName = user?.username || "أنا";
  const qc = useQueryClient();
  const { toast } = useToast();
  const create = useMutation({
    mutationFn: async (data: { title: string; description?: string; author: string; imageUrl?: string; location?: string }) => {
      const r = await fetch("/api/moments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/moments"] }); toast({ title: "📸 لحظة جديدة!", description: "تمت إضافة اللحظة بنجاح" }); },
  });

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImage(file, 1080, 0.82);
      setImagePreview(dataUrl);
      const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl }) });
      const data = await r.json();
      if (r.ok) setImageUrl(data.url);
    } catch { /**/ } finally { setUploading(false); }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    create.mutate({ title, description: desc || undefined, author: myName, imageUrl: imageUrl || undefined, location: location || undefined });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 300 }}
        className="w-full max-w-lg glass-strong rounded-t-3xl md:rounded-3xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.15)" }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors"><X size={22} /></button>
          <h2 className="text-white font-black">لحظة جديدة</h2>
          <motion.button
            whileTap={{ scale: 0.95 }} type="submit" form="new-moment-form"
            disabled={create.isPending || !title.trim() || uploading}
            className="text-sm font-black px-4 py-1.5 rounded-full disabled:opacity-40"
            style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
          >
            {create.isPending ? "..." : "نشر"}
          </motion.button>
        </div>

        <form id="new-moment-form" onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <Avatar name={myName} size="md" url={user?.avatarUrl} />
            <span className="text-white font-semibold text-sm">{myName}</span>
          </div>

          {/* Image picker */}
          <div
            onClick={() => fileRef.current?.click()}
            className="w-full h-52 rounded-2xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-white/40 overflow-hidden relative transition-all"
          >
            {imagePreview ? <img src={imagePreview} alt="" className="w-full h-full object-cover" /> : (
              <div className="text-center text-white/40">
                <div className="w-14 h-14 rounded-2xl bg-white/8 flex items-center justify-center mx-auto mb-3"><ImagePlus size={26} className="text-white/50" /></div>
                <p className="font-semibold text-sm">اضغط لإضافة صورة</p>
                <p className="text-xs mt-1 text-white/25">اختياري</p>
              </div>
            )}
            {uploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><Loader2 size={20} className="animate-spin text-white" /></div>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="عنوان اللحظة... ✨"
            className="w-full bg-white/8 border border-white/12 text-white placeholder:text-white/30 rounded-2xl px-4 py-3 text-sm outline-none" />
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="اكتب وصفاً... 💙" rows={2}
            className="w-full bg-white/8 border border-white/12 text-white placeholder:text-white/30 rounded-2xl px-4 py-3 text-sm outline-none resize-none" />
          <div className="flex items-center gap-2 bg-white/8 border border-white/12 rounded-2xl px-4 py-3">
            <MapPin size={16} className="text-white/40 flex-shrink-0" />
            <input value={location} onChange={e => setLocation(e.target.value)} placeholder="أضف موقعاً... (اختياري)"
              className="flex-1 bg-transparent text-white placeholder:text-white/30 text-sm outline-none" />
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/* ── Lightbox ───────────────────────────────────── */
function Lightbox({ moment, moments, onClose }: { moment: Moment; moments: Moment[]; onClose: () => void }) {
  const idx = moments.findIndex(m => m.id === moment.id);
  const [current, setCurrent] = useState(idx);
  const m = moments[current];
  if (!m?.imageUrl) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.95)", backdropFilter: "blur(10px)" }}
      onClick={onClose}
    >
      <button className="absolute top-5 end-5 text-white/60 hover:text-white p-2 z-10" onClick={onClose}><X size={24} /></button>
      {current > 0 && (
        <button className="absolute start-4 text-white/60 hover:text-white p-2 z-10" onClick={e => { e.stopPropagation(); setCurrent(c => c - 1); }}>
          <ChevronLeft size={28} />
        </button>
      )}
      {current < moments.length - 1 && (
        <button className="absolute end-4 text-white/60 hover:text-white p-2 z-10" onClick={e => { e.stopPropagation(); setCurrent(c => c + 1); }}>
          <ChevronRight size={28} />
        </button>
      )}
      <motion.img
        key={m.id}
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        src={m.imageUrl!} alt={m.title}
        className="max-w-full max-h-full rounded-xl shadow-2xl"
        style={{ maxHeight: "90vh", maxWidth: "90vw" }}
        onClick={e => e.stopPropagation()}
      />
      <div className="absolute bottom-5 text-center text-white/60 text-sm px-6">
        <p className="font-bold text-white">{m.title}</p>
        {m.description && <p>{m.description}</p>}
      </div>
    </motion.div>
  );
}

/* ── Main ───────────────────────────────────────── */
export default function Moments() {
  const { user } = useAuth();
  const username = user?.username || "";
  const { data: moments = [], isLoading } = useMoments();
  const { data: saved = [] } = useSavedMoments(username);
  const [showNew, setShowNew] = useState(false);
  const [viewMode, setViewMode] = useState<"feed" | "grid">("feed");
  const [lightboxMoment, setLightboxMoment] = useState<Moment | null>(null);

  const savedIds = saved.map(s => s.momentId);
  const imageMoments = moments.filter(m => m.imageUrl);

  return (
    <div className="relative min-h-screen">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 sticky top-0 z-20"
        style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-2">
          <Camera size={20} className="text-pink-400" />
          <h1 className="text-white font-black text-lg">لحظاتنا</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* Grid / Feed toggle */}
          <div className="flex rounded-xl overflow-hidden border border-white/12">
            <button
              onClick={() => setViewMode("feed")}
              className={`px-3 py-1.5 transition-all ${viewMode === "feed" ? "bg-white/15 text-white" : "text-white/35 hover:text-white/60"}`}
            >
              <LayoutList size={16} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 transition-all ${viewMode === "grid" ? "bg-white/15 text-white" : "text-white/35 hover:text-white/60"}`}
            >
              <Grid3x3 size={16} />
            </button>
          </div>
          {/* Desktop new post */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNew(true)}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-sm"
            style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
          >
            <Plus size={16} /> جديد
          </motion.button>
        </div>
      </div>

      {/* Stories */}
      <StoriesRow username={username} />

      {/* Divider */}
      <div className="h-px mx-4 mb-4" style={{ background: "rgba(255,255,255,0.06)" }} />

      {/* FAB mobile */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        onClick={() => setShowNew(true)}
        className="md:hidden fixed bottom-24 end-5 z-40 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl"
        style={{ background: "linear-gradient(135deg, #f472b6, #ec4899)", boxShadow: "0 0 25px rgba(236,72,153,0.5), 0 4px 15px rgba(0,0,0,0.4)" }}
      >
        <Plus size={26} className="text-white" />
      </motion.button>

      {/* Feed or Grid */}
      {isLoading ? (
        <div className="max-w-lg mx-auto px-4"><MomentsSkeleton /></div>
      ) : moments.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
          <div className="text-6xl mb-4">📸</div>
          <p className="text-white/50 font-semibold">لا توجد لحظات بعد</p>
          <p className="text-white/25 text-sm mt-1">أضف أولى لحظاتكما معاً 💙</p>
        </motion.div>
      ) : viewMode === "feed" ? (
        <div className="max-w-lg mx-auto px-4 pb-6 space-y-5">
          {moments.map((m, i) => (
            <MomentCard key={m.id} moment={m} index={i} savedIds={savedIds} username={username} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5 pb-24">
          {moments.map(m => (
            <GridCard key={m.id} moment={m} onClick={() => m.imageUrl && setLightboxMoment(m)} />
          ))}
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showNew && <NewPostModal onClose={() => setShowNew(false)} />}
        {lightboxMoment && <Lightbox moment={lightboxMoment} moments={imageMoments} onClose={() => setLightboxMoment(null)} />}
      </AnimatePresence>
    </div>
  );
}
