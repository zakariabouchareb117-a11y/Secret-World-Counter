import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Home, BookOpen, Camera, Star, MessageCircle, Settings, LogOut, Menu, Globe, Heart, ChevronRight } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { FloatingParticles } from "./FloatingParticles";

const NAV_ICONS = {
  home: Home,
  notes: BookOpen,
  moments: Camera,
  wishes: Star,
  chat: MessageCircle,
  settings: Settings,
};

const NAV_GRADIENTS: Record<string, string> = {
  "/home":     "from-blue-400 to-blue-600",
  "/notes":    "from-purple-400 to-purple-600",
  "/moments":  "from-pink-400 to-rose-600",
  "/wishes":   "from-yellow-400 to-amber-600",
  "/chat":     "from-cyan-400 to-blue-500",
  "/settings": "from-slate-400 to-slate-600",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isRtl = lang === "ar";

  const navItems = [
    { path: "/home",     icon: NAV_ICONS.home,     label: t.home },
    { path: "/notes",    icon: NAV_ICONS.notes,    label: t.notes },
    { path: "/moments",  icon: NAV_ICONS.moments,  label: t.moments },
    { path: "/wishes",   icon: NAV_ICONS.wishes,   label: t.wishes },
    { path: "/chat",     icon: NAV_ICONS.chat,     label: t.chat },
    { path: "/settings", icon: NAV_ICONS.settings, label: t.settings },
  ];

  const toggleLang = () => setLang(lang === "ar" ? "tr" : "ar");

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo/Brand */}
      <div className="px-4 py-6 text-center border-b border-white/10">
        <motion.div
          animate={{ scale: [1, 1.12, 1], rotate: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/20 mb-3 shadow-lg"
          style={{ boxShadow: `0 0 25px ${theme.accent}33` }}
        >
          <Heart size={28} className="fill-gold text-gold" style={{ filter: `drop-shadow(0 0 8px ${theme.accent}88)` }} />
        </motion.div>
        <h1 className="text-gold font-black text-sm leading-tight text-shadow-gold">{t.appName}</h1>
        {user && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-3 flex items-center justify-center gap-2 bg-white/8 rounded-xl px-3 py-1.5"
          >
            <div
              className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-black shadow-md"
            >
              {user.username[0].toUpperCase()}
            </div>
            <span className="text-white/65 text-xs font-medium truncate max-w-[90px]">{user.username}</span>
          </motion.div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item, idx) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          const grad = NAV_GRADIENTS[item.path];
          return (
            <Link key={item.path} href={item.path}>
              <motion.div
                initial={{ opacity: 0, x: isRtl ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ x: isRtl ? -3 : 3, backgroundColor: "rgba(255,255,255,0.1)" }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all text-sm relative overflow-hidden group`}
                style={isActive ? { backgroundColor: `${theme.accent}22`, border: `1px solid ${theme.accent}44` } : { border: "1px solid transparent" }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 rounded-xl"
                    style={{ backgroundColor: `${theme.accent}18` }}
                  />
                )}
                <div className={`relative w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 ${isActive ? `bg-gradient-to-br ${grad} shadow-md` : "bg-white/8 group-hover:bg-white/15"}`}>
                  <Icon size={17} className={isActive ? "text-white" : "text-white/60 group-hover:text-white"} />
                </div>
                <span className={`relative font-semibold transition-colors ${isActive ? "text-white" : "text-white/55 group-hover:text-white/90"}`}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="relative ms-auto">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                  </div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 pt-3 border-t border-white/10 space-y-0.5">
        <motion.button
          whileHover={{ x: isRtl ? -3 : 3 }}
          whileTap={{ scale: 0.97 }}
          onClick={toggleLang}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-white/55 hover:bg-white/10 hover:text-white transition-all text-sm group"
        >
          <div className="w-8 h-8 rounded-lg bg-white/8 group-hover:bg-white/15 flex items-center justify-center flex-shrink-0 transition-all">
            <Globe size={16} className="text-white/60 group-hover:text-white" />
          </div>
          <span className="font-medium">{lang === "ar" ? "🇹🇷 Türkçe" : "🇸🇦 العربية"}</span>
        </motion.button>
        <motion.button
          whileHover={{ x: isRtl ? -3 : 3 }}
          whileTap={{ scale: 0.97 }}
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-400/70 hover:bg-red-500/10 hover:text-red-300 transition-all text-sm group"
        >
          <div className="w-8 h-8 rounded-lg bg-red-500/10 group-hover:bg-red-500/20 flex items-center justify-center flex-shrink-0 transition-all">
            <LogOut size={16} className="text-red-400/70 group-hover:text-red-300" />
          </div>
          <span className="font-medium">{t.logout}</span>
        </motion.button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" dir={isRtl ? "rtl" : "ltr"}>
      {/* Floating particles (behind everything) */}
      <FloatingParticles />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0 relative z-10" style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(24px)", borderRight: "1px solid rgba(255,255,255,0.08)" }}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className={`fixed top-0 ${isRtl ? "right-0" : "left-0"} h-full w-60 z-40 md:hidden`}
            style={{ background: "rgba(10,20,50,0.97)", backdropFilter: "blur(30px)", borderRight: "1px solid rgba(255,255,255,0.1)" }}
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Mobile top bar */}
        <div
          className="md:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-20"
          style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
          >
            <Menu size={20} />
          </motion.button>

          <div className="flex items-center gap-2">
            <Heart size={16} className="fill-gold text-gold" style={{ filter: `drop-shadow(0 0 5px ${theme.accent})` }} />
            <span className="text-gold font-black text-sm text-shadow-gold">{t.appName}</span>
            <Heart size={16} className="fill-gold text-gold" style={{ filter: `drop-shadow(0 0 5px ${theme.accent})` }} />
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleLang}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 text-white/70 hover:bg-white/20 transition-all"
          >
            <Globe size={17} />
          </motion.button>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 16, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
