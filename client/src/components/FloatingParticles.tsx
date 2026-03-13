import { useEffect, useRef } from "react";

const PARTICLES = [
  { char: "💙", delay: 0, left: 8, duration: 12 },
  { char: "💛", delay: 2, left: 20, duration: 15 },
  { char: "🩷", delay: 4, left: 35, duration: 11 },
  { char: "⭐", delay: 1, left: 50, duration: 14 },
  { char: "💙", delay: 6, left: 65, duration: 13 },
  { char: "✨", delay: 3, left: 78, duration: 16 },
  { char: "💛", delay: 5, left: 88, duration: 10 },
  { char: "🌸", delay: 7, left: 15, duration: 18 },
  { char: "💜", delay: 2.5, left: 42, duration: 12 },
  { char: "🌟", delay: 8, left: 72, duration: 14 },
  { char: "🩷", delay: 1.5, left: 55, duration: 11 },
  { char: "💫", delay: 9, left: 30, duration: 16 },
];

export function FloatingParticles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className="absolute bottom-0 select-none"
          style={{
            left: `${p.left}%`,
            fontSize: "1.1rem",
            opacity: 0,
            animation: `float-up ${p.duration}s ease-in ${p.delay}s infinite`,
            willChange: "transform, opacity",
          }}
        >
          {p.char}
        </div>
      ))}

      {/* Twinkling stars */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={`star-${i}`}
          className="absolute w-1 h-1 rounded-full bg-white"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: 0.2,
            animation: `twinkle ${2 + Math.random() * 3}s ease-in-out ${Math.random() * 4}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
