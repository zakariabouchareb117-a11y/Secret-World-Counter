import { motion } from "framer-motion";
import { Bell, Heart, MessageCircle, Camera, Check } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import type { Notification } from "@shared/schema";

function timeAgo(date: string | Date | null) {
  if (!date) return "";
  const d = new Date(date as string);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "الآن";
  if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
  return `منذ ${Math.floor(diff / 86400)} يوم`;
}

const TYPE_ICON: Record<string, { icon: typeof Heart; color: string; bg: string }> = {
  like:    { icon: Heart,          color: "text-red-400",   bg: "bg-red-500/20" },
  comment: { icon: MessageCircle,  color: "text-blue-400",  bg: "bg-blue-500/20" },
  story:   { icon: Camera,         color: "text-purple-400",bg: "bg-purple-500/20" },
};

export default function Notifications() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const username = user?.username || "";

  const { data: notifs = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      const r = await fetch("/api/notifications", { headers: { "x-username": username } });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    enabled: !!username,
  });

  const markRead = useMutation({
    mutationFn: async () => {
      await fetch("/api/notifications/read", { method: "PATCH", headers: { "x-username": username } });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/notifications"] });
      qc.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div className="max-w-lg mx-auto px-4 py-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Bell size={22} className="text-yellow-400" />
          <h1 className="text-white font-black text-xl">الإشعارات</h1>
          {unread > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-black" style={{ background: "var(--theme-accent)", color: "var(--theme-accent-text)" }}>
              {unread}
            </span>
          )}
        </div>
        {unread > 0 && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => markRead.mutate()}
            className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors px-3 py-1.5 rounded-full bg-white/8"
          >
            <Check size={13} />
            تحديد كمقروء
          </motion.button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass-strong rounded-2xl h-16 animate-pulse" />
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
          <div className="text-6xl mb-4">🔔</div>
          <p className="text-white/50 font-semibold">لا إشعارات بعد</p>
          <p className="text-white/25 text-sm mt-1">ستظهر إشعارات الإعجابات والتعليقات هنا 💙</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {notifs.map((notif, i) => {
            const cfg = TYPE_ICON[notif.type] || TYPE_ICON.like;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-3 rounded-2xl transition-all"
                style={{
                  background: notif.read ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.09)",
                  border: `1px solid ${notif.read ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.15)"}`,
                }}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                  <Icon size={18} className={cfg.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white/90 text-sm leading-snug">
                    <span className="font-bold">{notif.fromUser}</span>{" "}
                    <span className="text-white/65">{notif.content}</span>
                  </p>
                  <p className="text-white/35 text-xs mt-0.5">{timeAgo(notif.createdAt)}</p>
                </div>
                {!notif.read && (
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: "var(--theme-accent)" }} />
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
