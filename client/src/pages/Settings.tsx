import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings as SettingsIcon, User, Globe, LogOut, Palette, Sparkles } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, type ThemeColor } from "@/contexts/ThemeContext";

const themeOptions: { key: ThemeColor; label: string; emoji: string; bg: string; glow: string }[] = [
  {
    key: "blue",
    label: "الأزرق الملكي",
    emoji: "💙",
    bg: "linear-gradient(135deg, #0f1f4a 0%, #1e3c72 50%, #2a5298 100%)",
    glow: "rgba(30,60,114,0.8)",
  },
  {
    key: "gold",
    label: "الذهبي الرومانسي",
    emoji: "💛",
    bg: "linear-gradient(135deg, #3d1e00 0%, #7c4a00 50%, #b8860b 100%)",
    glow: "rgba(184,134,11,0.8)",
  },
  {
    key: "pink",
    label: "الوردي الرقيق",
    emoji: "🩷",
    bg: "linear-gradient(135deg, #3d0020 0%, #7b1a4b 50%, #c2185b 100%)",
    glow: "rgba(194,24,91,0.8)",
  },
  {
    key: "mixed",
    label: "قوس قزح الحب",
    emoji: "🌈",
    bg: "linear-gradient(-45deg, #1e3c72, #7b1a4b, #b8860b, #c2185b, #2a5298)",
    glow: "rgba(255,100,180,0.7)",
  },
];

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-2xl p-5 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      <div className="flex items-center gap-2 mb-4 relative">
        <div className="text-gold">{icon}</div>
        <h2 className="text-white font-bold text-base">{title}</h2>
      </div>
      <div className="relative">{children}</div>
    </motion.div>
  );
}

export default function Settings() {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const { themeColor, setThemeColor } = useTheme();
  const [saved, setSaved] = useState(false);

  const handleThemeChange = (key: ThemeColor) => {
    setThemeColor(key);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        {/* Header */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
            <SettingsIcon size={22} className="text-gold" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{t.settingsTitle}</h1>
            <p className="text-white/40 text-xs">تخصيص تجربتك 💙</p>
          </div>
        </motion.div>

        {/* Profile */}
        <SectionCard title="الحساب" icon={<User size={19} />}>
          {user ? (
            <div className="flex items-center gap-4 bg-white/8 rounded-xl p-4 border border-white/10">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-400 via-pink-500 to-rose-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-purple-500/30">
                  {user.username[0].toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black/20" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-black text-lg truncate">{user.username}</p>
                <p className="text-white/45 text-sm truncate">{user.email}</p>
                <div className="flex items-center gap-1 mt-1">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                  <span className="text-green-400/80 text-xs">متصل الآن</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-white/40 text-sm">غير مسجل الدخول</p>
          )}
        </SectionCard>

        {/* Language */}
        <SectionCard title={t.language} icon={<Globe size={19} />}>
          <div className="flex gap-3">
            {[
              { code: "ar" as const, flag: "🇸🇦", label: t.arabic, desc: "العربية" },
              { code: "tr" as const, flag: "🇹🇷", label: t.turkish, desc: "Türkçe" },
            ].map(item => (
              <motion.button
                key={item.code}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setLang(item.code)}
                className={`flex-1 py-4 rounded-xl font-bold transition-all border-2 flex flex-col items-center gap-1.5 relative overflow-hidden ${
                  lang === item.code
                    ? "bg-gold/90 text-blue-900 border-gold shadow-lg shadow-gold/30"
                    : "bg-white/8 text-white border-white/15 hover:border-white/30 hover:bg-white/15"
                }`}
              >
                {lang === item.code && (
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                )}
                <span className="text-2xl relative">{item.flag}</span>
                <span className="text-sm relative">{item.desc}</span>
              </motion.button>
            ))}
          </div>
        </SectionCard>

        {/* Theme colors */}
        <SectionCard title="لون ومظهر الموقع" icon={<Palette size={19} />}>
          <div className="grid grid-cols-2 gap-3">
            {themeOptions.map((opt, i) => {
              const isActive = themeColor === opt.key;
              const isMixed = opt.key === "mixed";
              return (
                <motion.button
                  key={opt.key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleThemeChange(opt.key)}
                  className={`relative flex flex-col items-center gap-2.5 p-5 rounded-2xl border-2 overflow-hidden transition-all ${
                    isActive
                      ? "border-white shadow-xl"
                      : "border-white/15 hover:border-white/35"
                  }`}
                  style={isActive ? { boxShadow: `0 0 25px ${opt.glow}, 0 8px 30px rgba(0,0,0,0.3)` } : {}}
                >
                  {/* Background */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: opt.bg,
                      backgroundSize: isMixed ? "400% 400%" : undefined,
                      animation: isMixed ? "aurora 4s ease infinite" : undefined,
                    }}
                  />
                  <div className="absolute inset-0 bg-black/20" />

                  {/* Active check */}
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2.5 end-2.5 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md"
                    >
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 3.5L3.8 6.5L9 1" stroke="#1e3c72" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </motion.div>
                  )}

                  <span className="relative text-3xl drop-shadow-lg">{opt.emoji}</span>
                  <span className="relative text-white font-bold text-xs text-center leading-tight drop-shadow-md">{opt.label}</span>

                  {isMixed && (
                    <span className="relative flex items-center gap-1 text-white/70 text-xs">
                      <Sparkles size={11} /> متحرك
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {saved && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-3 flex items-center justify-center gap-2 bg-green-500/15 border border-green-500/30 rounded-xl py-2"
              >
                <span className="text-green-400 text-sm font-semibold">✅ تم تطبيق المظهر!</span>
              </motion.div>
            )}
          </AnimatePresence>
        </SectionCard>

        {/* App info */}
        <SectionCard title="" icon={null}>
          <div className="text-center py-2">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="text-4xl mb-2"
            >
              💙💛
            </motion.div>
            <h3 className="text-gold font-black text-lg text-shadow-gold">{t.appName}</h3>
            <p className="text-white/35 text-xs mt-1">زكريا & إخلاص · منذ 20 أكتوبر 2024 💕</p>
            <p className="text-white/20 text-xs mt-2">عالمنا الخاص 🔒</p>
          </div>
        </SectionCard>

        {/* Logout */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl border transition-all font-bold text-red-400 border-red-500/20 hover:bg-red-500/12 hover:border-red-400/40 group"
          style={{ background: "rgba(239,68,68,0.06)" }}
        >
          <LogOut size={19} className="group-hover:rotate-12 transition-transform" />
          {t.logout}
        </motion.button>
      </motion.div>
    </div>
  );
}

