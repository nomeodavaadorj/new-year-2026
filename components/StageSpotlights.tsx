"use client";

import React, { useMemo } from "react";

export default function StageSpotlights() {
  // Generate random positions for floating golden dust/glitter motes
  const particles = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      left: `${(i * 4.1 + 7) % 94}%`,
      top: `${(i * 3.7 + 5) % 65}%`,
      size: `${(i % 3) * 1.5 + 2}px`,
      duration: `${6 + (i % 5) * 2}s`,
      delay: `${(i % 7) * 0.8}s`,
    }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {/* Upper Theater Ceiling Spotlights - Cross Beams */}
      <div
        className="absolute -top-10 left-[15%] w-80 h-[120%] rotate-[22deg] origin-top opacity-35 spotlight-beam"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 238, 195, 0.45) 0%, rgba(220, 160, 60, 0.12) 40%, transparent 80%)",
        }}
      />
      <div
        className="absolute -top-10 right-[15%] w-80 h-[120%] -rotate-[22deg] origin-top opacity-35 spotlight-beam"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 238, 195, 0.45) 0%, rgba(220, 160, 60, 0.12) 40%, transparent 80%)",
        }}
      />

      {/* Center Stage Downward Halo on Billboard */}
      <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-gradient-to-b from-[#ffdf88]/15 via-[#c78623]/8 to-transparent filter blur-3xl" />

      {/* Floor Spotlight Glow (Left of Red Carpet) */}
      <div className="absolute bottom-28 left-[18%] w-40 h-40 rounded-full bg-[#ffea9f]/20 filter blur-2xl" />

      {/* SECRET SANTA SPOTLIGHT
          Anchored to the Secret Santa hotspot center in StageScene:
          mobile 84% / 78%, desktop (md+) 68% / 65%.
          Beam drops from the ceiling, pool of light lands on the spot. */}
      <div
        className="absolute top-0 left-[84%] md:left-[68%] -translate-x-1/2 w-28 md:w-36 h-[78%] md:h-[65%] opacity-40 spotlight-beam"
        style={{
          clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)",
          background:
            "linear-gradient(180deg, rgba(255, 238, 195, 0.55) 0%, rgba(220, 160, 60, 0.18) 55%, rgba(255, 234, 159, 0.28) 100%)",
        }}
      />
      <div className="absolute top-[78%] md:top-[65%] left-[84%] md:left-[68%] -translate-x-1/2 -translate-y-1/2 w-36 h-36 md:w-52 md:h-52 rounded-full bg-[#ffea9f]/25 filter blur-2xl" />

      {/* Floating Golden Dust / Confetti Motes */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="glitter-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
