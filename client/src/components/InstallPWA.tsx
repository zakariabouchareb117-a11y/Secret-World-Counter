import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPWA() {
  const { theme } = useTheme();
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Check if already running as PWA
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches
      || (window.navigator as any).standalone;
    if (isStandalone) return;

    // Check if already dismissed
    const dismissed = localStorage.getItem("pwa-dismissed");
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
      setTimeout(() => setShow(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setShow(false);
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem("pwa-dismissed", "1");
  };

  if (installed) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 20 }}
          className="fixed bottom-24 left-4 right-4 z-50 md:left-auto md:right-6 md:w-80"
        >
          <div
            className="rounded-2xl p-4 shadow-2xl flex items-center gap-3"
            style={{
              background: "rgba(13,13,43,0.97)",
              border: `1px solid ${theme.accent}44`,
              backdropFilter: "blur(30px)",
              boxShadow: `0 8px 40px rgba(0,0,0,0.5), 0 0 20px ${theme.accent}22`,
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl"
              style={{ background: `${theme.accent}22` }}
            >
              💙
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm">ثبّت التطبيق</p>
              <p className="text-white/50 text-xs mt-0.5">استخدم عالمنا السري كتطبيق</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleInstall}
                className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                style={{ background: `${theme.accent}DD`, color: theme.accentText }}
              >
                <Download size={12} className="inline me-1" />
                تثبيت
              </motion.button>
              <button onClick={handleDismiss} className="text-white/30 hover:text-white/60 transition-colors p-1">
                <X size={14} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
