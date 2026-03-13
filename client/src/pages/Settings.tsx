import { useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, User, Globe, LogOut, Palette } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, themes, type ThemeColor } from "@/contexts/ThemeContext";

export default function Settings() {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const { themeColor, setThemeColor } = useTheme();
  const [saved, setSaved] = useState(false);

  const themeOptions: { key: ThemeColor; label: string; emoji: string; preview: string }[] = [
    { key: "blue", label: "الأزرق الملكي", emoji: "💙", preview: "from-blue-900 to-blue-700" },
    { key: "gold", label: "الذهبي", emoji: "💛", preview: "from-yellow-900 to-yellow-700" },
    { key: "pink", label: "الوردي", emoji: "🩷", preview: "from-pink-900 to-pink-700" },
  ];

  return (
    <div className="p-6 max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <SettingsIcon className="text-gold" size={26} />
          <h1 className="text-3xl font-bold text-gold">{t.settingsTitle}</h1>
        </div>

        {/* Profile Card */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="text-gold" size={20} />
            <h2 className="text-white font-semibold text-lg">الحساب</h2>
          </div>
          {user ? (
            <div className="flex items-center gap-4 bg-white/10 rounded-xl p-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {user.username[0].toUpperCase()}
              </div>
              <div>
                <p className="text-white font-bold text-lg">{user.username}</p>
                <p className="text-white/50 text-sm">{user.email}</p>
              </div>
            </div>
          ) : (
            <p className="text-white/50">غير مسجل</p>
          )}
        </div>

        {/* Language */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="text-gold" size={20} />
            <h2 className="text-white font-semibold text-lg">{t.language}</h2>
          </div>
          <div className="flex gap-3">
            {[
              { code: "ar" as const, flag: "🇸🇦", label: t.arabic },
              { code: "tr" as const, flag: "🇹🇷", label: t.turkish },
            ].map(item => (
              <motion.button
                key={item.code}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setLang(item.code)}
                className={`flex-1 py-3.5 rounded-xl font-bold transition-all border-2 flex items-center justify-center gap-2 ${
                  lang === item.code
                    ? "bg-gold text-blue-900 border-gold shadow-md"
                    : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                }`}
              >
                <span className="text-xl">{item.flag}</span>
                {item.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Theme Colors */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="text-gold" size={20} />
            <h2 className="text-white font-semibold text-lg">لون الموقع</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map(opt => (
              <motion.button
                key={opt.key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setThemeColor(opt.key); setSaved(true); setTimeout(() => setSaved(false), 1500); }}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all overflow-hidden ${
                  themeColor === opt.key ? "border-gold shadow-lg shadow-gold/20" : "border-white/20 hover:border-white/40"
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${opt.preview} opacity-60`} />
                <span className="relative text-3xl">{opt.emoji}</span>
                <span className="relative text-white text-xs font-semibold">{opt.label}</span>
                {themeColor === opt.key && (
                  <div className="absolute top-2 right-2 w-3 h-3 bg-gold rounded-full" />
                )}
              </motion.button>
            ))}
          </div>
          {saved && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-400 text-xs text-center mt-3">
              ✅ تم تطبيق اللون!
            </motion.p>
          )}
        </div>

        {/* App Info */}
        <div className="glass rounded-2xl p-5 text-center">
          <div className="text-4xl mb-2">💙💛</div>
          <h3 className="text-gold font-bold text-xl mb-1">{t.appName}</h3>
          <p className="text-white/40 text-sm">زكريا & إخلاص · منذ 20 أكتوبر 2024</p>
        </div>

        {/* Logout */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-bold"
        >
          <LogOut size={20} />
          {t.logout}
        </motion.button>
      </motion.div>
    </div>
  );
}
