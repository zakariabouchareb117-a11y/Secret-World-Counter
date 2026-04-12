import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, LockOpen, UserPlus, LogIn, Eye, EyeOff, Clock, Shield } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

type Tab = "login" | "register";

export default function Login() {
  const [, setLocation] = useLocation();
  const { t, lang } = useLang();
  const { login } = useAuth();
  const [tab, setTab] = useState<Tab>("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingState, setPendingState] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({ username: "", email: "", password: "", confirm: "" });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true); setPendingState(false);
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      const data = await r.json();
      if (r.ok) {
        login({ id: data.id, username: data.username, email: data.email, isAdmin: data.isAdmin ?? false });
        setLocation(data.isAdmin ? "/admin" : "/home");
      } else if (data.pending) {
        setPendingState(true);
        setError(data.message);
      } else {
        setError(data.message || t.wrongCredentials);
      }
    } catch {
      setError(t.wrongCredentials);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (regForm.password !== regForm.confirm) {
      setError("كلمتا السر غير متطابقتين");
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: regForm.username, email: regForm.email, password: regForm.password }),
      });
      const data = await r.json();
      if (r.ok) {
        if (data.pending) {
          setSuccess(data.message);
          setTab("login");
          setLoginForm({ email: regForm.email, password: "" });
          setRegForm({ username: "", email: "", password: "", confirm: "" });
        } else {
          // First user (admin) — direct login
          login({ id: data.id, username: data.username, email: data.email, isAdmin: data.isAdmin ?? false });
          setLocation("/admin");
        }
      } else {
        setError(data.message || "حدث خطأ");
      }
    } catch {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" dir={lang === "ar" ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass w-full max-w-md rounded-3xl overflow-hidden"
      >
        {/* Header */}
        <div className="text-center pt-8 pb-4 px-8">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="inline-block mb-4"
          >
            <Heart size={60} className="text-gold fill-gold drop-shadow-lg" />
          </motion.div>
          <h1 className="text-3xl font-bold text-gold text-shadow">{t.appName}</h1>
          <p className="text-white/60 text-sm mt-1">{t.tagline}</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex mx-6 mb-6 bg-white/10 rounded-2xl p-1">
          {[
            { key: "login" as Tab, icon: <LogIn size={16} />, label: t.login },
            { key: "register" as Tab, icon: <UserPlus size={16} />, label: "إنشاء حساب" },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => { setTab(key); setError(""); setSuccess(""); setPendingState(false); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === key ? "bg-gold text-blue-900 shadow" : "text-white/60 hover:text-white"
              }`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        <div className="px-8 pb-8">
          {/* Success */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-green-500/20 border border-green-500/40 text-green-300 text-sm rounded-2xl p-4 mb-4 text-center"
              >
                <Clock size={18} className="inline mb-1 me-1" />
                {success}
                <p className="text-green-400/70 text-xs mt-1">ستصلك رسالة تيليغرام عند الموافقة</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pending state */}
          <AnimatePresence>
            {pendingState && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl p-4 mb-4 text-center"
                style={{ background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.3)" }}
              >
                <div className="text-3xl mb-2">⏳</div>
                <p className="text-yellow-300 font-bold text-sm">في انتظار الموافقة</p>
                <p className="text-yellow-300/60 text-xs mt-1">يراجع المشرف طلبك عبر تيليغرام</p>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {tab === "login" ? (
              <motion.form key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">{t.email}</label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900"
                    required
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">{t.password}</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={loginForm.password}
                      onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                      className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900 pr-12"
                      required
                      data-testid="input-password"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                {!pendingState && error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 font-bold text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-70"
                  data-testid="button-login">
                  <LockOpen size={20} />
                  {loading ? t.checking : t.enter}
                </motion.button>
              </motion.form>
            ) : (
              <motion.form key="register" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleRegister} className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-white/40 bg-white/5 rounded-xl px-3 py-2 mb-2">
                  <Shield size={12} />
                  <span>التسجيل يحتاج موافقة المشرف</span>
                </div>
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">الاسم (سيظهر للجميع)</label>
                  <input
                    type="text"
                    value={regForm.username}
                    onChange={e => setRegForm(p => ({ ...p, username: e.target.value }))}
                    placeholder="مثال: زكريا أو إخلاص"
                    className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900"
                    required
                    data-testid="input-username"
                  />
                </div>
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">{t.email}</label>
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900"
                    required
                    data-testid="input-reg-email"
                  />
                </div>
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">{t.password}</label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={regForm.password}
                      onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))}
                      className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900 pr-12"
                      required
                      data-testid="input-reg-password"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-gold text-sm font-semibold mb-1.5">تأكيد كلمة السر</label>
                  <input
                    type="password"
                    value={regForm.confirm}
                    onChange={e => setRegForm(p => ({ ...p, confirm: e.target.value }))}
                    className="w-full p-3.5 rounded-xl bg-white/90 border-2 border-transparent focus:border-gold outline-none text-blue-900"
                    required
                    data-testid="input-confirm"
                  />
                </div>
                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 font-bold text-base flex items-center justify-center gap-2 shadow-lg disabled:opacity-70"
                  data-testid="button-register">
                  <UserPlus size={20} />
                  {loading ? "جارٍ الإرسال..." : "إرسال طلب التسجيل"}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
