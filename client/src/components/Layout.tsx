import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Home, BookOpen, Camera, Star, MessageCircle, Settings, LogOut, Menu, X, Globe } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t, lang, setLang, displayName } = useLang();
  const isRtl = lang === "ar";

  const navItems = [
    { path: "/home", icon: <Home size={20} />, label: t.home },
    { path: "/notes", icon: <BookOpen size={20} />, label: t.notes },
    { path: "/moments", icon: <Camera size={20} />, label: t.moments },
    { path: "/wishes", icon: <Star size={20} />, label: t.wishes },
    { path: "/chat", icon: <MessageCircle size={20} />, label: t.chat },
    { path: "/settings", icon: <Settings size={20} />, label: t.settings },
  ];

  const handleLogout = () => {
    if (confirm(t.confirmLogout)) {
      localStorage.removeItem("isAuthenticated");
      window.location.href = "/";
    }
  };

  const toggleLang = () => setLang(lang === "ar" ? "tr" : "ar");

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-6 px-4">
      <div className="text-center mb-8">
        <div className="text-3xl mb-1">💙💛</div>
        <h1 className="text-gold font-bold text-lg leading-tight">{t.appName}</h1>
        {displayName && (
          <p className="text-white/60 text-sm mt-1">مرحباً، {displayName}</p>
        )}
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <motion.div
                whileHover={{ x: isRtl ? -3 : 3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${
                  isActive
                    ? "bg-gold text-blue-900 font-bold shadow-md"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 mt-4">
        <button
          onClick={toggleLang}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all"
        >
          <Globe size={20} />
          <span>{lang === "ar" ? "🇹🇷 Türkçe" : "🇸🇦 العربية"}</span>
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={20} />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" dir={isRtl ? "rtl" : "ltr"}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 flex-shrink-0 bg-gradient-to-b from-blue-950 to-blue-900 border-e border-white/10">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-30 md:hidden"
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
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className={`fixed top-0 ${isRtl ? "right-0" : "left-0"} h-full w-64 z-40 md:hidden
              bg-gradient-to-b from-blue-950 to-blue-900 border-e border-white/10`}
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center justify-between p-4 bg-blue-950/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="text-white p-1.5 rounded-lg hover:bg-white/10">
            <Menu size={24} />
          </button>
          <span className="text-gold font-bold">{t.appName}</span>
          <button onClick={toggleLang} className="text-white/70 p-1.5 rounded-lg hover:bg-white/10">
            <Globe size={20} />
          </button>
        </div>

        <main className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
