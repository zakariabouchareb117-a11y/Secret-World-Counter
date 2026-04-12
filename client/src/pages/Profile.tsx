import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Grid3x3, Bookmark, Heart, MessageCircle, Edit3, Check, X, Camera, MapPin } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Moment, SavedMoment } from "@shared/schema";

const AVATAR_GRADIENTS = [
  "from-purple-400 via-pink-500 to-rose-500",
  "from-blue-400 via-cyan-400 to-teal-400",
  "from-amber-400 via-orange-400 to-rose-400",
  "from-green-400 via-emerald-400 to-cyan-400",
];

function compressImage(file: File, maxPx = 400, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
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
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const username = user?.username || "";
  const avatarGrad = AVATAR_GRADIENTS[username.charCodeAt(0) % AVATAR_GRADIENTS.length];
  const [tab, setTab] = useState<"posts" | "saved">("posts");
  const [editMode, setEditMode] = useState(false);
  const [bio, setBio] = useState(user?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const { data: moments = [] } = useQuery<Moment[]>({
    queryKey: ["/api/moments"],
    queryFn: async () => { const r = await fetch("/api/moments"); return r.json(); },
  });

  const { data: saved = [] } = useQuery<SavedMoment[]>({
    queryKey: ["/api/saved"],
    queryFn: async () => {
      const r = await fetch("/api/saved", { headers: { "x-username": username } });
      return r.json();
    },
    enabled: !!username,
  });

  const myMoments = moments.filter(m => m.author === username);
  const myLikesCount = moments.reduce((acc, m) => acc + (m.likes?.filter(l => l === username).length ?? 0), 0);
  const savedMomentIds = saved.map(s => s.momentId);
  const savedMomentsList = moments.filter(m => savedMomentIds.includes(m.id));

  const saveProfile = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-user-id": String(user?.id) },
        body: JSON.stringify({ bio, avatarUrl }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: (data) => {
      updateUser?.({ ...user!, bio: data.bio, avatarUrl: data.avatarUrl });
      setEditMode(false);
      toast({ title: "✅ تم حفظ الملف الشخصي" });
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await compressImage(file, 400, 0.85);
      const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl }) });
      const data = await r.json();
      if (r.ok) setAvatarUrl(data.url);
    } catch { /* ignore */ }
    finally { setUploadingAvatar(false); }
  };

  const displayMoments = tab === "posts" ? myMoments : savedMomentsList;

  return (
    <div className="max-w-lg mx-auto pb-8">
      {/* Cover gradient */}
      <div className="h-36 w-full relative" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>
        <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, var(--theme-accent)44, transparent)` }} />
      </div>

      {/* Avatar + info */}
      <div className="px-5 -mt-16 relative">
        <div className="flex items-end justify-between mb-4">
          {/* Avatar */}
          <div className="relative">
            <div
              className="w-24 h-24 rounded-full border-4 border-black/50 overflow-hidden shadow-2xl cursor-pointer"
              style={{ background: avatarUrl ? undefined : `linear-gradient(135deg, var(--theme-accent), var(--theme-accent)88)` }}
              onClick={() => editMode && fileRef.current?.click()}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={username} className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${avatarGrad} flex items-center justify-center text-white font-black text-3xl`}>
                  {username[0]?.toUpperCase()}
                </div>
              )}
              {editMode && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  {uploadingAvatar ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera size={20} className="text-white" />
                  )}
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </div>

          {/* Edit / Save buttons */}
          <div className="flex gap-2">
            {editMode ? (
              <>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => saveProfile.mutate()}
                  disabled={saveProfile.isPending}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm shadow"
                  style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}
                >
                  <Check size={15} /> حفظ
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setEditMode(false); setBio(user?.bio || ""); setAvatarUrl(user?.avatarUrl || ""); }}
                  className="p-2 rounded-xl bg-white/10 text-white/60"
                >
                  <X size={15} />
                </motion.button>
              </>
            ) : (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setEditMode(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm bg-white/10 text-white hover:bg-white/15 transition-all"
              >
                <Edit3 size={14} /> تعديل
              </motion.button>
            )}
          </div>
        </div>

        {/* Username + bio */}
        <div className="mb-5">
          <h1 className="text-white font-black text-xl mb-0.5">@{username}</h1>
          {editMode ? (
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="اكتب شيئاً عن نفسك... 💙"
              rows={2}
              maxLength={150}
              className="w-full bg-white/8 border border-white/15 text-white placeholder:text-white/30 rounded-xl px-3 py-2 text-sm outline-none resize-none mt-2"
            />
          ) : (
            <p className="text-white/60 text-sm leading-relaxed">{bio || "لا توجد سيرة ذاتية بعد..."}</p>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-4 mb-6">
          {[
            { label: "منشور", value: myMoments.length },
            { label: "إعجاب أُعطي", value: myLikesCount },
            { label: "محفوظ", value: saved.length },
          ].map(stat => (
            <div key={stat.label} className="flex-1 text-center p-3 rounded-2xl" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <div className="text-white font-black text-xl">{stat.value}</div>
              <div className="text-white/40 text-xs">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-2xl mb-5" style={{ background: "rgba(255,255,255,0.06)" }}>
          {[
            { key: "posts", icon: Grid3x3, label: "المنشورات" },
            { key: "saved", icon: Bookmark, label: "المحفوظات" },
          ].map(t => (
            <motion.button
              key={t.key}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTab(t.key as "posts" | "saved")}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition-all"
              style={tab === t.key
                ? { background: "var(--theme-accent)", color: "var(--theme-accent-text)" }
                : { color: "rgba(255,255,255,0.45)" }
              }
            >
              <t.icon size={15} /> {t.label}
            </motion.button>
          ))}
        </div>

        {/* Grid */}
        {displayMoments.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="text-5xl mb-3">{tab === "posts" ? "📸" : "🔖"}</div>
            <p className="text-white/40 text-sm">{tab === "posts" ? "لم تنشر أي لحظة بعد" : "لم تحفظ أي منشور بعد"}</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-3 gap-1 rounded-2xl overflow-hidden">
            {displayMoments.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className="relative aspect-square cursor-pointer group overflow-hidden"
                onClick={() => m.imageUrl && setLightboxImg(m.imageUrl)}
              >
                {m.imageUrl ? (
                  <img src={m.imageUrl} alt={m.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl" style={{ background: "rgba(255,255,255,0.06)" }}>📝</div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex gap-3 text-white text-xs font-bold">
                    <span className="flex items-center gap-1"><Heart size={13} className="fill-white" />{m.likes?.length ?? 0}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={13} />{m.location ? <MapPin size={11} /> : ""}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(10px)" }}
            onClick={() => setLightboxImg(null)}
          >
            <motion.img
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              src={lightboxImg}
              className="max-w-full max-h-full rounded-2xl shadow-2xl"
              style={{ maxHeight: "90vh", maxWidth: "90vw" }}
            />
            <button className="absolute top-5 end-5 text-white/60 hover:text-white p-2" onClick={() => setLightboxImg(null)}>
              <X size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
