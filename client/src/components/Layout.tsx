import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Home, BookOpen, Camera, Star, MessageCircle, Settings, LogOut, Menu, X, Globe } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const isRtl = lang === "ar";

  const navItems = [
    { path: "/home", icon: <Home size={19} />, label: t.home },
    { path: "/notes", icon: <BookOpen size={19} />, label: t.notes },
    { path: "/moments", icon: <Camera size={19} />, label: t.moments },
    { path: "/wishes", icon: <Star size={19} />, label: t.wishes },
    { path: "/chat", icon: <MessageCircle size={19} />, label: t.chat },
    { path: "/settings", icon: <Settings size={19} />, label: t.settings },
  ];

  const toggleLang = () => setLang(lang === "ar" ? "tr" : "ar");

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-5 px-3">
      {/* Logo */}
      <div className="text-center mb-6 px-2">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 3 }} className="text-3xl mb-1">💙💛</motion.div>
        <h1 className="text-gold font-bold text-base leading-tight">{t.appName}</h1>
        {user && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-bold">
              {user.username[0].toUpperCase()}
            </div>
            <span className="text-white/60 text-xs">{user.username}</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map(item => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <motion.div
                whileHover={{ x: isRtl ? -3 : 3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition-all text-sm ${
                  isActive
                    ? "font-bold shadow-md"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
                style={isActive ? { backgroundColor: theme.accent, color: theme.accentText } : {}}
              >
                {item.icon}
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="space-y-1 mt-3 border-t border-white/10 pt-3">
        <button onClick={toggleLang} className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-white/60 hover:bg-white/10 hover:text-white transition-all text-sm">
          <Globe size={18} />
          <span>{lang === "ar" ? "🇹🇷 Türkçe" : "🇸🇦 العربية"}</span>
        </button>
        <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-red-400/80 hover:bg-red-500/10 hover:text-red-300 transition-all text-sm">
          <LogOut size={18} />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" dir={isRtl ? "rtl" : "ltr"}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0 bg-black/30 backdrop-blur-xl border-e border-white/10">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 250 }}
            className={`fixed top-0 ${isRtl ? "right-0" : "left-0"} h-full w-56 z-40 md:hidden bg-blue-950/95 backdrop-blur-xl border-e border-white/10`}
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-black/30 backdrop-blur-md border-b border-white/10 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="text-white/80 p-1.5 rounded-lg hover:bg-white/10 active:bg-white/20">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-gold font-bold text-sm">{t.appName}</span>
          </div>
          <button onClick={toggleLang} className="text-white/60 p-1.5 rounded-lg hover:bg-white/10">
            <Globe size={18} />
          </button>
        </div>

        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
