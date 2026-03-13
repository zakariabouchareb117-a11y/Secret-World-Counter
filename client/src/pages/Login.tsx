import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, LockOpen, User } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";

export default function Login() {
  const [, setLocation] = useLocation();
  const { t, lang, setDisplayName } = useLang();
  const [step, setStep] = useState<"login" | "name">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (r.ok) {
        localStorage.setItem("isAuthenticated", "true");
        const savedName = localStorage.getItem("displayName");
        if (savedName) {
          setLocation("/home");
        } else {
          setStep("name");
        }
      } else {
        setError(t.wrongCredentials);
      }
    } catch {
      setError(t.wrongCredentials);
    } finally {
      setLoading(false);
    }
  };

  const handleNameSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setDisplayName(nameInput.trim());
    setLocation("/home");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" dir={lang === "ar" ? "rtl" : "ltr"}>
      <AnimatePresence mode="wait">
        {step === "login" ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="glass w-full max-w-md p-8 rounded-3xl text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              className="inline-block mb-5"
            >
              <Heart size={64} className="text-gold fill-gold drop-shadow-lg" />
            </motion.div>

            <h1 className="text-4xl font-bold text-gold mb-2 text-shadow">{t.appName}</h1>
            <p className="text-white/70 mb-8 text-base">{t.tagline}</p>

            <form onSubmit={handleLogin} className="space-y-5 text-start">
              <div>
                <label className="block text-gold mb-2 font-semibold text-sm">{t.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-4 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none transition-all text-blue-900 placeholder:text-blue-900/40"
                  required
                  data-testid="input-email"
                />
              </div>
              <div>
                <label className="block text-gold mb-2 font-semibold text-sm">{t.password}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-4 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none transition-all text-blue-900 placeholder:text-blue-900/40"
                  required
                  data-testid="input-password"
                />
              </div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm font-medium text-center">
                  {error}
                </motion.p>
              )}

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full p-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg"
                data-testid="button-login"
              >
                <LockOpen size={20} />
                {loading ? t.checking : t.enter}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="name"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="glass w-full max-w-md p-8 rounded-3xl text-center"
          >
            <div className="text-5xl mb-4">💙</div>
            <h2 className="text-2xl font-bold text-gold mb-2">{t.chooseDisplayName}</h2>
            <p className="text-white/60 text-sm mb-6">هذا الاسم سيظهر في المذكرات والدردشة</p>

            <form onSubmit={handleNameSave} className="space-y-4">
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-400" size={18} />
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={t.displayNamePlaceholder}
                  className="w-full p-4 pr-12 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none transition-all text-blue-900 text-center font-bold text-lg"
                  autoFocus
                  data-testid="input-display-name"
                />
              </div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={!nameInput.trim()}
                className="w-full p-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 font-bold text-lg disabled:opacity-50 shadow-lg"
                data-testid="button-save-name"
              >
                {t.saveAndEnter} 💙
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
