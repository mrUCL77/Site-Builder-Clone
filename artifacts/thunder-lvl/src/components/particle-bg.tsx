import { useMemo } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  dur: number;
  color: string;
}

const COLORS = [
  "rgba(168,85,247,0.7)",
  "rgba(251,191,36,0.6)",
  "rgba(34,211,238,0.5)",
  "rgba(168,85,247,0.4)",
  "rgba(251,191,36,0.4)",
];

export function ParticleBg({ count = 60 }: { count?: number }) {
  const particles = useMemo<Particle[]>(() => {
    const seed = (n: number) => ((n * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: seed(i * 7) * 100,
      y: seed(i * 13) * 100,
      size: 1 + seed(i * 17) * 2.5,
      delay: seed(i * 23) * 10,
      dur: 4 + seed(i * 31) * 8,
      color: COLORS[i % COLORS.length],
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full particle-float"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}

      {/* Lightning streaks */}
      {[0.2, 0.5, 0.75].map((pos, i) => (
        <div
          key={`l${i}`}
          className="absolute w-px lightning-streak"
          style={{
            left: `${pos * 100}%`,
            top: 0,
            height: "100%",
            background: "linear-gradient(to bottom, transparent, rgba(168,85,247,0.15) 30%, rgba(251,191,36,0.1) 60%, transparent)",
            animationDelay: `${i * 2.5}s`,
          }}
        />
      ))}
    </div>
  );
}
