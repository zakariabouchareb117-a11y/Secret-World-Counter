import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds } from "date-fns";

export function LoveCounter() {
  const startDate = new Date("2024-10-20T00:00:00");
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      
      const days = differenceInDays(now, startDate);
      const hours = differenceInHours(now, startDate) % 24;
      const minutes = differenceInMinutes(now, startDate) % 60;
      const seconds = differenceInSeconds(now, startDate) % 60;

      setTime({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-gradient-to-br from-[#9370DB] to-[#FF69B4] p-6 rounded-2xl shadow-xl max-w-2xl mx-auto my-8 text-center border border-white/20"
    >
      <h3 className="text-xl text-white mb-4 font-semibold opacity-90">Days & Hours of Our Love</h3>
      <div className="text-3xl md:text-5xl font-bold text-white text-shadow tabular-nums tracking-wider font-[Segoe UI]">
        {time.days}d {time.hours}h {time.minutes}m {time.seconds}s
      </div>
    </motion.div>
  );
}
