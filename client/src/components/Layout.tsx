import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, BookOpen, Camera, Star, MessageCircle,
  Settings, LogOut, Globe, Heart, User, Shield,
} from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { FloatingParticles } from "./FloatingParticles";
import { InstallPWA } from "./InstallPWA";

/* ── nav config ─────────────────────────────────── */
const NAV_GRADIENTS: Record<string, string> = {
  "/home":     "from-blue-400 to-indigo-600",
  "/notes":    "from-violet-400 to-purple-600",
  "/moments":  "from-pink-400 to-rose-600",
  "/wishes":   "from-yellow-400 to-amber-600",
  "/chat":     "from-teal-400 to-cyan-600",
  "/settings": "from-slate-400 to-slate-600",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isRtl = lang === "ar";

  const bottomNav = [
    { path: "/home",    icon: Home,          label: t.home },
    { path: "/notes",   icon: BookOpen,      label: t.notes },
    { path: "/moments", icon: Camera,        label: t.moments, featured: true },
    { path: "/wishes",  icon: Star,          label: t.wishes },
    { path: "/chat",    icon: MessageCircle, label: t.chat },
  ];

  const sideNav = [
    ...bottomNav,
    { path: "/settings", icon: Settings, label: t.settings },
  ];

  const toggleLang = () => setLang(lang === "ar" ? "tr" : "ar");

  /* ── Desktop Sidebar ─────────────────────────── */
  const SidebarContent = () => (
    <div className="flex flex-col h-full py-4">
      {/* Brand */}
      <div className="px-5 mb-6">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg"
            style={{ background: `linear-gradient(135deg, ${theme.accent}cc, ${theme.accent}88)`, boxShadow: `0 0 20px ${theme.accent}44` }}
          >
            <Heart size={20} className="fill-white text-white" />
          </motion.div>
          <div>
            <div className="text-white font-black text-sm leading-tight">{t.appName}</div>
            {user && <div className="text-white/40 text-xs">{user.username}</div>}
          </div>
        </div>
      </div>

      {/* User profile pill */}
      {user && (
        <div className="mx-3 mb-5 p-3 rounded-2xl" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 via-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-sm shadow-lg">
                {user.username[0].toUpperCase()}
              </div>
              <div className="absolute bottom-0 end-0 w-3 h-3 bg-green-400 rounded-full border-2 border-black/30 shadow" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white font-bold text-sm truncate">{user.username}</div>
              <div className="text-green-400 text-xs">متصل الآن</div>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {sideNav.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          const grad = NAV_GRADIENTS[item.path];
          return (
            <Link key={item.path} href={item.path}>
              <motion.div
                whileHover={{ x: isRtl ? -4 : 4 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all relative group"
                style={isActive
                  ? { background: `${theme.accent}1A`, border: `1px solid ${theme.accent}33` }
                  : { border: "1px solid transparent" }
                }
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${isActive ? `bg-gradient-to-br ${grad} shadow-md` : "bg-white/8 group-hover:bg-white/14"}`}>
                  <Icon size={18} className={isActive ? "text-white" : "text-white/55 group-hover:text-white"} />
                </div>
                <span className={`text-sm font-semibold transition-colors ${isActive ? "text-white" : "text-white/50 group-hover:text-white/85"}`}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="ms-auto w-1.5 h-1.5 rounded-full" style={{ background: theme.accent }} />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pt-3 mt-3 border-t border-white/8 space-y-0.5">
        {user?.isAdmin && (
          <Link href="/admin">
            <div className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl cursor-pointer transition-all"
              style={location === "/admin"
                ? { background: `${theme.accent}1A`, border: `1px solid ${theme.accent}33`, color: theme.accent }
                : { color: "rgba(255,215,0,0.6)" }
              }
            >
              <Shield size={17} />
              <span className="text-sm font-semibold">لوحة التحكم</span>
            </div>
          </Link>
        )}
        <button onClick={toggleLang} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-white/45 hover:bg-white/8 hover:text-white/80 transition-all text-sm">
          <Globe size={17} />
          <span>{lang === "ar" ? "🇹🇷 Türkçe" : "🇸🇦 العربية"}</span>
        </button>
        <button onClick={logout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm">
          <LogOut size={17} />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  /* ── Page header (mobile) ────────────────────── */
  const pageTitle: Record<string, string> = {
    "/home":     t.appName,
    "/notes":    t.privateNotes,
    "/moments":  t.beautifulMoments,
    "/wishes":   t.ourWishes,
    "/chat":     t.privateChat,
    "/settings": t.settingsTitle,
  };

  return (
    <div className="min-h-screen" dir={isRtl ? "rtl" : "ltr"}>
      <FloatingParticles />

      {/* ── Desktop layout ──────────────────────── */}
      <div className="hidden md:flex min-h-screen">
        <aside
          className="w-60 flex-shrink-0 flex flex-col relative z-10"
          style={{ background: "rgba(0,0,0,0.38)", backdropFilter: "blur(28px) saturate(180%)", borderInlineEnd: "1px solid rgba(255,255,255,0.07)" }}
        >
          <SidebarContent />
        </aside>
        <main className="flex-1 relative z-10 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ── Mobile layout ───────────────────────── */}
      <div className="flex flex-col md:hidden min-h-screen relative z-10">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-4 py-3 sticky top-0 z-30 flex-shrink-0"
          style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(24px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <button onClick={toggleLang} className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:bg-white/15 transition-all">
            <Globe size={17} />
          </button>

          <div className="flex items-center gap-2">
            <Heart size={15} className="fill-gold text-gold" style={{ filter: `drop-shadow(0 0 5px ${theme.accent})` }} />
            <span className="text-white font-black text-sm" style={{ textShadow: `0 0 12px ${theme.accent}80` }}>
              {pageTitle[location] || t.appName}
            </span>
            <Heart size={15} className="fill-gold text-gold" style={{ filter: `drop-shadow(0 0 5px ${theme.accent})` }} />
          </div>

          <Link href="/settings">
            <div className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-pink-500 text-white font-black text-sm shadow-md">
              {user?.username[0].toUpperCase() ?? "?"}
            </div>
          </Link>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Nav Bar */}
        <div
          className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around px-2 pb-safe"
          style={{
            background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(30px) saturate(200%)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            paddingBottom: "max(8px, env(safe-area-inset-bottom))",
            paddingTop: "10px",
          }}
        >
          {bottomNav.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            const grad = NAV_GRADIENTS[item.path];

            if (item.featured) {
              return (
                <Link key={item.path} href={item.path}>
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className="relative -mt-7 flex flex-col items-center"
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl bg-gradient-to-br ${grad}`}
                      style={{ boxShadow: isActive ? `0 0 20px rgba(236,72,153,0.5), 0 4px 15px rgba(0,0,0,0.4)` : "0 4px 15px rgba(0,0,0,0.4)" }}
                    >
                      <Icon size={26} className="text-white" />
                    </div>
                    <span className="text-[10px] text-white/60 mt-1 font-medium">{item.label}</span>
                  </motion.div>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path}>
                <motion.div
                  whileTap={{ scale: 0.88 }}
                  className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl"
                >
                  <div className="relative">
                    <div className={`w-7 h-7 flex items-center justify-center transition-all`}>
                      <Icon
                        size={22}
                        className={isActive ? "text-white" : "text-white/40"}
                        style={isActive ? { filter: `drop-shadow(0 0 6px ${theme.accent})` } : {}}
                      />
                    </div>
                    {isActive && (
                      <motion.div
                        layoutId="bottomIndicator"
                        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                        style={{ background: theme.accent }}
                      />
                    )}
                  </div>
                  <span className={`text-[10px] font-semibold transition-colors ${isActive ? "text-white" : "text-white/35"}`}>
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            );
          })}

          {/* Settings icon */}
          <Link href="/settings">
            <motion.div
              whileTap={{ scale: 0.88 }}
              className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl"
            >
              <div className="w-7 h-7 flex items-center justify-center">
                <Settings
                  size={22}
                  className={location === "/settings" ? "text-white" : "text-white/40"}
                  style={location === "/settings" ? { filter: `drop-shadow(0 0 6px ${theme.accent})` } : {}}
                />
              </div>
              <span className={`text-[10px] font-semibold transition-colors ${location === "/settings" ? "text-white" : "text-white/35"}`}>
                {t.settings}
              </span>
            </motion.div>
          </Link>
        </div>
      </div>
      <InstallPWA />
    </div>
  );
}
