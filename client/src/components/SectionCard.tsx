import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SectionCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function SectionCard({ children, className = "", delay = 0 }: SectionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={`glass-card p-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}
