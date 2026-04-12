import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, CheckCircle, XCircle, Clock, Shield,
  BarChart3, MessageCircle, Camera, BookOpen, Star,
  LogOut, RefreshCw, ChevronDown, Wifi,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocation } from "wouter";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  status: string;
  isAdmin: boolean;
  createdAt: string;
}

interface Stats {
  users: { total: number; pending: number; approved: number; rejected: number };
  notes: number;
  moments: number;
  messages: number;
  wishes: number;
}

function useAdminHeaders(userId: number) {
  return { "Content-Type": "application/json", "x-user-id": String(userId) };
}

const STATUS_CONFIG = {
  pending:  { label: "قيد الانتظار", icon: <Clock size={13} />,       color: "text-yellow-400", bg: "bg-yellow-400/15 border-yellow-400/30" },
  approved: { label: "موافق عليه",   icon: <CheckCircle size={13} />, color: "text-green-400",  bg: "bg-green-400/15 border-green-400/30"  },
  rejected: { label: "مرفوض",        icon: <XCircle size={13} />,    color: "text-red-400",    bg: "bg-red-400/15 border-red-400/30"      },
};

type FilterTab = "all" | "pending" | "approved" | "rejected";

export default function Admin() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<FilterTab>("pending");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const headers = useAdminHeaders(user?.id ?? 0);

  const { data: users = [], isLoading: loadingUsers, refetch } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const r = await fetch("/api/admin/users", { headers });
      if (!r.ok) throw new Error("Unauthorized");
      return r.json();
    },
    refetchInterval: 15000,
  });

  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const r = await fetch("/api/admin/stats", { headers });
      if (!r.ok) throw new Error("Unauthorized");
      return r.json();
    },
    refetchInterval: 30000,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const r = await fetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status }),
      });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
  });

  const filtered = users.filter(u => filter === "all" ? true : u.status === filter);

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield size={48} className="text-white/20 mx-auto mb-3" />
          <p className="text-white/40">غير مصرح لك</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{ background: "linear-gradient(135deg, #0d0d2b 0%, #0a0a1e 50%, #1a0a2e 100%)" }}
      dir="rtl"
    >
      {/* ── Header ─────────────────────────────────── */}
      <div
        className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between"
        style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${theme.accent}22`, border: `1px solid ${theme.accent}44` }}
          >
            <Shield size={18} style={{ color: theme.accent }} />
          </div>
          <div>
            <p className="text-white font-black text-sm">لوحة التحكم</p>
            <p className="text-white/35 text-xs">مرحباً {user.username} 👑</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => refetch()}
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white transition-all"
          >
            <RefreshCw size={15} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setLocation("/home")}
            className="px-3 py-2 rounded-xl text-xs font-bold transition-all"
            style={{ background: `${theme.accent}22`, color: theme.accent, border: `1px solid ${theme.accent}33` }}
          >
            الموقع
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={logout}
            className="w-9 h-9 rounded-xl bg-red-500/15 hover:bg-red-500/25 flex items-center justify-center text-red-400 transition-all"
          >
            <LogOut size={15} />
          </motion.button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">

        {/* ── Stats Grid ─────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "المستخدمون", value: stats?.users.total ?? "-", icon: <Users size={18} />, accent: theme.accent },
            { label: "في الانتظار", value: stats?.users.pending ?? "-", icon: <Clock size={18} />, accent: "#fbbf24" },
            { label: "الرسائل",    value: stats?.messages ?? "-",     icon: <MessageCircle size={18} />, accent: "#818cf8" },
            { label: "اللحظات",   value: stats?.moments ?? "-",      icon: <Camera size={18} />, accent: "#f472b6" },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl p-4 flex flex-col gap-2"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${s.accent}22`, color: s.accent }}>
                {s.icon}
              </div>
              <p className="text-white font-black text-2xl leading-none">{s.value}</p>
              <p className="text-white/40 text-xs">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* ── More Stats ─────────────────────────────── */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "الملاحظات", value: stats?.notes ?? "-",  icon: <BookOpen size={15} />, color: "#a78bfa" },
            { label: "الأمنيات",  value: stats?.wishes ?? "-", icon: <Star size={15} />,     color: "#fbbf24" },
            { label: "موافق عليه",value: stats?.users.approved ?? "-", icon: <CheckCircle size={15} />, color: "#34d399" },
          ].map((s, i) => (
            <div
              key={i}
              className="rounded-xl px-3 py-3 flex items-center gap-2"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <span style={{ color: s.color }}>{s.icon}</span>
              <div>
                <p className="text-white font-bold text-sm">{s.value}</p>
                <p className="text-white/35 text-xs">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Users Table ────────────────────────────── */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {/* Section Header */}
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-2">
              <Users size={16} style={{ color: theme.accent }} />
              <p className="text-white font-bold text-sm">إدارة المستخدمين</p>
              {stats?.users.pending ? (
                <span className="text-xs bg-yellow-400/20 text-yellow-400 rounded-full px-2 py-0.5 font-bold">
                  {stats.users.pending} انتظار
                </span>
              ) : null}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 px-3 pt-3 pb-2">
            {(["all", "pending", "approved", "rejected"] as FilterTab[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filter === f ? "text-blue-900" : "text-white/40 hover:text-white/70"
                }`}
                style={filter === f ? { background: theme.accent } : { background: "rgba(255,255,255,0.06)" }}
              >
                {{ all: "الكل", pending: "انتظار", approved: "موافق", rejected: "مرفوض" }[f]}
                {f !== "all" && (
                  <span className="ms-1 opacity-70">
                    ({users.filter(u => u.status === f).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Users List */}
          <div className="px-3 pb-3 space-y-2">
            {loadingUsers ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw size={20} className="animate-spin text-white/30" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-8 text-white/30 text-sm">لا يوجد مستخدمون</div>
            ) : (
              <AnimatePresence>
                {filtered.map((u) => {
                  const cfg = STATUS_CONFIG[u.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
                  const isExpanded = expandedId === u.id;

                  return (
                    <motion.div
                      key={u.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="rounded-xl overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                    >
                      {/* User Row */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : u.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-start"
                      >
                        {/* Avatar */}
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                          style={{ background: `${theme.accent}22`, color: theme.accent }}
                        >
                          {u.username[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-white font-bold text-sm truncate">{u.username}</p>
                            {u.isAdmin && (
                              <span className="text-[10px] bg-gold/20 text-gold rounded-full px-1.5 py-0.5 font-bold flex-shrink-0">Admin</span>
                            )}
                          </div>
                          <p className="text-white/35 text-xs truncate">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full border ${cfg.color} ${cfg.bg}`}>
                            {cfg.icon} {cfg.label}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-white/30 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                          />
                        </div>
                      </button>

                      {/* Expanded Actions */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                          >
                            <div className="px-4 py-3 space-y-2">
                              <p className="text-white/30 text-xs">
                                تاريخ التسجيل: {new Date(u.createdAt).toLocaleDateString("ar-SA")}
                              </p>
                              {!u.isAdmin && (
                                <div className="flex gap-2">
                                  {u.status !== "approved" && (
                                    <motion.button
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => updateStatus.mutate({ id: u.id, status: "approved" })}
                                      disabled={updateStatus.isPending}
                                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                                      style={{ background: "rgba(52,211,153,0.2)", color: "#34d399", border: "1px solid rgba(52,211,153,0.3)" }}
                                    >
                                      <CheckCircle size={15} />
                                      موافقة
                                    </motion.button>
                                  )}
                                  {u.status !== "rejected" && (
                                    <motion.button
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => updateStatus.mutate({ id: u.id, status: "rejected" })}
                                      disabled={updateStatus.isPending}
                                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                                      style={{ background: "rgba(248,113,113,0.2)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)" }}
                                    >
                                      <XCircle size={15} />
                                      رفض
                                    </motion.button>
                                  )}
                                  {u.status !== "pending" && (
                                    <motion.button
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => updateStatus.mutate({ id: u.id, status: "pending" })}
                                      disabled={updateStatus.isPending}
                                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                                      style={{ background: "rgba(251,191,36,0.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,0.25)" }}
                                    >
                                      <Clock size={15} />
                                    </motion.button>
                                  )}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* ── Telegram Status ─────────────────────────── */}
        <div
          className="rounded-2xl p-4 flex items-center gap-3"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-blue-400">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.02 9.52c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.883.701z"/>
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm">بوت تيليغرام</p>
            <p className="text-white/40 text-xs">إشعارات التسجيل + الموافقة</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-bold">نشط</span>
          </div>
        </div>

      </div>
    </div>
  );
}
