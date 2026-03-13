import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

const START_DATE = new Date("2024-10-20T00:00:00");

function getTimeDiff() {
  const diff = Date.now() - START_DATE.getTime();
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function CounterBox({ value, label }: { value: number; label: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="flex flex-col items-center bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-5 border border-white/30 min-w-[80px]"
    >
      <motion.span
        key={value}
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-3xl md:text-4xl font-bold text-white tabular-nums"
      >
        {String(value).padStart(2, "0")}
      </motion.span>
      <span className="text-gold text-sm mt-1 font-medium">{label}</span>
    </motion.div>
  );
}

export default function Home() {
  const { t } = useLang();
  const { user } = useAuth();
  const displayName = user?.username;
  const [time, setTime] = useState(getTimeDiff());

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeDiff()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="max-w-2xl w-full"
      >
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="inline-block mb-4"
        >
          <Heart size={64} className="text-gold fill-gold drop-shadow-lg" />
        </motion.div>

        <h1 className="text-4xl md:text-5xl font-bold text-gold mb-2 text-shadow">{t.ourJourney}</h1>
        <p className="text-white/80 text-lg mb-3">{t.since}</p>

        {displayName && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white/60 text-base mb-8"
          >
            💙 {displayName}
          </motion.p>
        )}

        <div className="glass rounded-3xl p-8 mb-8">
          <p className="text-gold font-semibold text-lg mb-6">{t.loveCounter}</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <CounterBox value={time.days} label={t.days} />
            <CounterBox value={time.hours} label={t.hours} />
            <CounterBox value={time.minutes} label={t.minutes} />
            <CounterBox value={time.seconds} label={t.seconds} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { emoji: "📝", label: t.notes, path: "/notes" },
            { emoji: "📸", label: t.moments, path: "/moments" },
            { emoji: "⭐", label: t.wishes, path: "/wishes" },
            { emoji: "💬", label: t.chat, path: "/chat" },
          ].map((item) => (
            <motion.a
              key={item.path}
              href={item.path}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.97 }}
              className="glass rounded-2xl p-4 flex flex-col items-center gap-2 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <span className="text-3xl">{item.emoji}</span>
              <span className="text-white/80 text-sm font-medium">{item.label}</span>
            </motion.a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
