import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Heart, BookOpen, Camera, Star, MessageCircle, Settings } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Link } from "wouter";

const START_DATE = new Date("2024-10-20T00:00:00");

function getTimeDiff() {
  const diff = Date.now() - START_DATE.getTime();
  const s = Math.floor(diff / 1000);
  return {
    days:    Math.floor(s / 86400),
    hours:   Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

function CounterUnit({ value, label, delay }: { value: number; label: string; delay: number }) {
  const prev = useRef(value);
  const [pop, setPop] = useState(false);
  useEffect(() => {
    if (prev.current !== value) { prev.current = value; setPop(true); setTimeout(() => setPop(false), 260); }
  }, [value]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring" }}
      className="glass-strong rounded-2xl flex flex-col items-center px-4 py-4 min-w-[72px] relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-white/6 to-transparent pointer-events-none" />
      <motion.span
        key={value}
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="text-3xl md:text-4xl font-black text-white tabular-nums"
        style={{ textShadow: "0 0 20px rgba(255,215,0,0.6)" }}
      >
        {String(value).padStart(2, "0")}
      </motion.span>
      <span className="text-gold text-xs font-bold mt-1 tracking-wide">{label}</span>
    </motion.div>
  );
}

const FEATURES = [
  { path: "/notes",    icon: BookOpen,      label_ar: "مذكراتنا",   label_tr: "Notlarımız",   grad: "from-violet-500 to-purple-700",  glow: "violet" },
  { path: "/moments",  icon: Camera,        label_ar: "لحظاتنا",    label_tr: "Anlarımız",    grad: "from-pink-500 to-rose-700",      glow: "pink" },
  { path: "/wishes",   icon: Star,          label_ar: "أمنياتنا",   label_tr: "Dileklerimiz", grad: "from-amber-400 to-orange-600",   glow: "amber" },
  { path: "/chat",     icon: MessageCircle, label_ar: "دردشتنا",    label_tr: "Sohbetimiz",   grad: "from-teal-400 to-cyan-600",      glow: "teal" },
  { path: "/settings", icon: Settings,      label_ar: "الإعدادات",  label_tr: "Ayarlar",      grad: "from-slate-400 to-slate-600",    glow: "slate" },
];

const GLOW_COLORS: Record<string, string> = {
  violet: "rgba(139,92,246,0.35)", pink: "rgba(236,72,153,0.35)",
  amber:  "rgba(245,158,11,0.35)", teal: "rgba(20,184,166,0.35)",
  slate:  "rgba(100,116,139,0.25)",
};

export default function Home() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const { theme } = useTheme();
  const [time, setTime] = useState(getTimeDiff());

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeDiff()), 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { value: time.days, label: t.days },
    { value: time.hours, label: t.hours },
    { value: time.minutes, label: t.minutes },
    { value: time.seconds, label: t.seconds },
  ];

  return (
    <div className="min-h-screen flex flex-col px-4 py-6 max-w-2xl mx-auto">

      {/* ── Profile / greeting ─────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-5 mb-5 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/8 pointer-events-none" />
        <div className="flex items-center gap-4">
          {/* Animated heart avatar */}
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="relative w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${theme.accent}cc, ${theme.accent}66)`, boxShadow: `0 0 25px ${theme.accent}55` }}
          >
            <Heart size={32} className="fill-white text-white" style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.5))" }} />
          </motion.div>
          <div className="flex-1 min-w-0">
            <p className="text-white/50 text-sm mb-0.5">
              {lang === "ar" ? "أهلاً" : "Merhaba"} 👋
            </p>
            <h2 className="text-white font-black text-xl leading-tight">{user?.username || "زكريا & إخلاص"}</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-green-400 text-xs font-medium">
                {lang === "ar" ? "في عالمكما الخاص 💙" : "Özel dünyanızdasınız 💙"}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Love Counter ───────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-strong rounded-3xl p-6 mb-5 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-gold/8 to-pink-500/5 pointer-events-none" />

        <div className="text-center mb-5">
          <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-full px-4 py-1.5 mb-3">
            <Heart size={14} className="fill-red-400 text-red-400" />
            <span className="text-white/70 text-xs font-bold tracking-widest uppercase">{t.loveCounter}</span>
            <Heart size={14} className="fill-red-400 text-red-400" />
          </div>
          <p className="text-white/35 text-xs">{t.since}</p>
        </div>

        <div className="flex justify-center gap-3 flex-wrap">
          {units.map((u, i) => (
            <CounterUnit key={u.label} value={u.value} label={u.label} delay={i * 0.08} />
          ))}
        </div>

        {/* Animated emoji row */}
        <div className="flex justify-center gap-2 mt-5">
          {["💙", "❤️", "💛", "🩷", "✨"].map((e, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
              className="text-lg select-none"
            >
              {e}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* ── Feature grid ───────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-white/40 text-xs font-bold tracking-widest uppercase mb-3 px-1">
          {lang === "ar" ? "عالمنا" : "Dünyamız"}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {FEATURES.map((f, i) => {
            const label = lang === "ar" ? f.label_ar : f.label_tr;
            return (
              <motion.div
                key={f.path}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + i * 0.06, type: "spring" }}
              >
                <Link href={f.path}>
                  <motion.div
                    whileHover={{ scale: 1.04, y: -4 }}
                    whileTap={{ scale: 0.96 }}
                    className="glass-strong rounded-2xl p-5 cursor-pointer group relative overflow-hidden"
                    style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                  >
                    {/* Glow bg */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      style={{ background: `radial-gradient(circle at 30% 30%, ${GLOW_COLORS[f.glow]}, transparent 70%)` }}
                    />
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.grad} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                      style={{ boxShadow: `0 4px 16px ${GLOW_COLORS[f.glow]}` }}
                    >
                      <f.icon size={22} className="text-white" />
                    </div>
                    <p className="text-white font-bold text-sm">{label}</p>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Bottom tagline ─────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center mt-6 pb-2"
      >
        <p className="text-white/20 text-xs">💙 عالمنا السري · منذ 20 أكتوبر 2024 💙</p>
      </motion.div>
    </div>
  );
}
