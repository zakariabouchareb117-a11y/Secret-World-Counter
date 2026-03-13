import { useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, User, Globe, LogOut, Save } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";

export default function Settings() {
  const { t, lang, setLang, displayName, setDisplayName } = useLang();
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setDisplayName(name);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    if (confirm(t.confirmLogout)) {
      localStorage.removeItem("isAuthenticated");
      window.location.href = "/";
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="text-gold" size={28} />
          <h1 className="text-3xl font-bold text-gold">{t.settingsTitle}</h1>
        </div>

        <div className="space-y-4">
          {/* Display Name */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="text-gold" size={20} />
              <h2 className="text-white font-semibold text-lg">{t.displayName}</h2>
            </div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.displayNamePlaceholder}
              className="w-full bg-white/10 text-white placeholder:text-white/40 rounded-xl px-4 py-3 border border-white/20 focus:border-gold outline-none transition-all mb-4"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all ${
                saved ? "bg-green-500 text-white" : "bg-gold text-blue-900 hover:bg-yellow-400"
              }`}
            >
              <Save size={18} />
              {saved ? t.saved : t.saveSettings}
            </motion.button>
          </div>

          {/* Language */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="text-gold" size={20} />
              <h2 className="text-white font-semibold text-lg">{t.language}</h2>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setLang("ar")}
                className={`flex-1 py-3 rounded-xl font-bold transition-all border-2 ${
                  lang === "ar"
                    ? "bg-gold text-blue-900 border-gold"
                    : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                }`}
              >
                🇸🇦 {t.arabic}
              </button>
              <button
                onClick={() => setLang("tr")}
                className={`flex-1 py-3 rounded-xl font-bold transition-all border-2 ${
                  lang === "tr"
                    ? "bg-gold text-blue-900 border-gold"
                    : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                }`}
              >
                🇹🇷 {t.turkish}
              </button>
            </div>
          </div>

          {/* App Info */}
          <div className="glass rounded-2xl p-5 text-center">
            <div className="text-4xl mb-2">💙💛</div>
            <h3 className="text-gold font-bold text-xl mb-1">{t.appName}</h3>
            <p className="text-white/50 text-sm">زكريا & إخلاص · منذ 20 أكتوبر 2024</p>
          </div>

          {/* Logout */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-bold"
          >
            <LogOut size={20} />
            {t.logout}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
