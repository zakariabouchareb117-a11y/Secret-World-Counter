import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Heart, BookOpen, Camera, Star, MessageCircle } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";

const START_DATE = new Date("2024-10-20T00:00:00");

function getTimeDiff() {
  const diff = Date.now() - START_DATE.getTime();
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days:    Math.floor(totalSeconds / 86400),
    hours:   Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function CounterBox({ value, label, index }: { value: number; label: string; index: number }) {
  const prevRef = useRef(value);
  const [pop, setPop] = useState(false);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setPop(true);
      const t = setTimeout(() => setPop(false), 280);
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6, type: "spring" }}
      whileHover={{ scale: 1.06, y: -3 }}
      className="glass-strong rounded-2xl flex flex-col items-center px-5 py-5 min-w-[78px] relative overflow-hidden cursor-default"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      <motion.span
        key={value}
        initial={{ y: -6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="text-3xl md:text-4xl font-black text-white tabular-nums"
        style={{ textShadow: "0 0 20px rgba(255,215,0,0.5), 0 2px 6px rgba(0,0,0,0.4)" }}
      >
        {String(value).padStart(2, "0")}
      </motion.span>
      <span className="text-gold text-xs md:text-sm mt-1.5 font-semibold tracking-wide">{label}</span>
    </motion.div>
  );
}

const quickLinks = [
  { path: "/notes",   Icon: BookOpen,      label_ar: "مذكراتنا",     label_tr: "Notlarımız",   gradient: "from-purple-500 to-purple-700", shadow: "shadow-purple-500/20" },
  { path: "/moments", Icon: Camera,        label_ar: "لحظاتنا",      label_tr: "Anlarımız",    gradient: "from-pink-500 to-rose-600",    shadow: "shadow-pink-500/20" },
  { path: "/wishes",  Icon: Star,          label_ar: "أمنياتنا",     label_tr: "Dileklerimiz", gradient: "from-yellow-500 to-amber-600", shadow: "shadow-yellow-500/20" },
  { path: "/chat",    Icon: MessageCircle, label_ar: "دردشتنا",      label_tr: "Sohbetimiz",   gradient: "from-blue-500 to-cyan-600",    shadow: "shadow-blue-500/20" },
];

export default function Home() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const displayName = user?.username;
  const [time, setTime] = useState(getTimeDiff());

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeDiff()), 1000);
    return () => clearInterval(interval);
  }, []);

  const counterItems = [
    { value: time.days,    label: t.days },
    { value: time.hours,   label: t.hours },
    { value: time.minutes, label: t.minutes },
    { value: time.seconds, label: t.seconds },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 text-center relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, type: "spring", bounce: 0.3 }}
        className="max-w-2xl w-full"
      >
        {/* Animated Heart */}
        <motion.div
          animate={{ scale: [1, 1.18, 1], rotate: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
          className="inline-block mb-6"
        >
          <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 glow-gold">
            <Heart size={46} className="fill-gold text-gold" style={{ filter: "drop-shadow(0 0 18px rgba(255,215,0,0.8))" }} />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-gold/25"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-8px] rounded-full border border-dotted border-white/15"
            />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-black mb-2 text-shimmer"
        >
          {t.ourJourney}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="text-white/55 text-sm mb-4"
        >
          {t.since}
        </motion.p>

        {displayName && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: "spring" }}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-7 backdrop-blur-sm"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow">
              {displayName[0].toUpperCase()}
            </div>
            <span className="text-white/75 text-sm">💙 {displayName}</span>
          </motion.div>
        )}

        {/* Counter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-strong rounded-3xl p-6 mb-7 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-pink-500/5 pointer-events-none" />
          <div className="flex items-center justify-center gap-2 mb-5">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
            <span className="text-gold font-bold text-xs tracking-[0.2em] uppercase px-2">{t.loveCounter}</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          </div>
          <div className="flex justify-center gap-3 flex-wrap">
            {counterItems.map((item, i) => (
              <CounterBox key={item.label} value={item.value} label={item.label} index={i} />
            ))}
          </div>
          <div className="mt-5 flex items-center justify-center gap-1.5">
            {["❤️", "✨", "💙", "💛", "🩷", "✨", "❤️"].map((c, i) => (
              <motion.span key={i} animate={{ y: [0, -5, 0] }} transition={{ duration: 1.8, delay: i * 0.18, repeat: Infinity }} className="text-sm select-none">
                {c}
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* Quick nav */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickLinks.map((item, i) => {
            const label = lang === "ar" ? item.label_ar : item.label_tr;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 + i * 0.08 }}
              >
                <Link href={item.path}>
                  <motion.div
                    whileHover={{ scale: 1.08, y: -5 }}
                    whileTap={{ scale: 0.94 }}
                    className={`glass rounded-2xl p-4 flex flex-col items-center gap-2.5 cursor-pointer group border border-white/10 hover:border-white/30 transition-all duration-300 shadow-lg ${item.shadow}`}
                  >
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-300`}>
                      <item.Icon size={21} className="text-white" />
                    </div>
                    <span className="text-white/75 text-sm font-semibold group-hover:text-white transition-colors">{label}</span>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
