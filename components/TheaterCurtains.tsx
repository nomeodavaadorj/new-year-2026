"use client";

import React, { useState, useRef, useEffect } from "react";

interface TheaterCurtainsProps {
  isOpen: boolean;
  onOpen: (guestName: string) => void;
  onClose: () => void;
}

const OPEN_DELAY = 320;

export default function TheaterCurtains({ isOpen, onOpen }: TheaterCurtainsProps) {
  const [spotPos, setSpotPos] = useState({ x: "50%", y: "48%" });
  const [isOpening, setIsOpening] = useState(false);
  const [renderEnvelope, setRenderEnvelope] = useState(!isOpen);
  const curtainRef = useRef<HTMLDivElement>(null);

  // Smoothly keep envelope mounted during fade-out, or restore when closed
  useEffect(() => {
    if (!isOpen) {
      setRenderEnvelope(true);
      setIsOpening(false);
      return;
    }

    const timer = setTimeout(() => {
      setRenderEnvelope(false);
    }, 750);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // Spotlight follows the cursor/touch, otherwise rests at center
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpen) return;
    setSpotPos({
      x: `${e.clientX}px`,
      y: `${e.clientY}px`,
    });
  };

  const handlePointerLeave = () => {
    setSpotPos({ x: "50%", y: "48%" });
  };

  const handleTriggerOpen = () => {
    if (isOpening || isOpen) return;
    setIsOpening(true);

    setTimeout(() => {
      onOpen("Our guest of honour");
      setTimeout(() => setIsOpening(false), 1200);
    }, OPEN_DELAY);
  };

  const envelopeDismissed = isOpening || isOpen;

  return (
    <div
      id="curtain"
      ref={curtainRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`curtain-stage fixed inset-0 z-50 ${isOpen ? "open pointer-events-none" : "pointer-events-auto"
        }`}
      style={
        {
          "--x": spotPos.x,
          "--y": spotPos.y,
        } as React.CSSProperties
      }
    >
      <style>{`
        .curtain-stage .c {
          transition: transform 2.6s cubic-bezier(0.25, 0.85, 0.15, 1), opacity 1.8s ease !important;
          will-change: transform, opacity;
        }
        .curtain-stage .c.r {
          transition-delay: 120ms !important;
        }
        .curtain-stage .spot {
          transition: opacity 1.1s ease !important;
        }
        .curtain-stage.open .spot {
          opacity: 0 !important;
        }
      `}</style>

      {/* LEFT & RIGHT VELVET CURTAINS */}
      <div className="c l" />
      <div className="c r" />

      {/* INTERACTIVE FOLLOW SPOTLIGHT */}
      <div className="spot" />

      {/* ARTISTIC "UA" OSCAR ENVELOPE & WAX SEAL */}
      {renderEnvelope && (
        <div
          className={`absolute inset-0 flex items-center justify-center z-20 p-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${envelopeDismissed
              ? "opacity-0 scale-105 pointer-events-none"
              : "opacity-100 scale-100"
            }`}
        >
          <button
            type="button"
            onClick={handleTriggerOpen}
            aria-label="Open ceremony envelope"
            className={`group relative w-72 h-48 sm:w-96 sm:h-60 cursor-pointer focus:outline-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${envelopeDismissed ? "scale-105" : "hover:scale-[1.04] active:scale-[0.97]"
              }`}
          >
            {/* Ambient Gold Backlight */}
            <div className="absolute -inset-4 rounded-2xl bg-[#e2b865]/20 blur-2xl group-hover:bg-[#ffe2a0]/35 transition-all duration-500" />

            {/* Envelope Body */}
            <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-[#2a040d] via-[#180207] to-[#0d0104] border border-[#e2b865]/70 shadow-[0_25px_70px_rgba(0,0,0,0.95),inset_0_0_30px_rgba(226,184,101,0.15)] overflow-hidden">
              <svg viewBox="0 0 400 250" className="w-full h-full">
                <defs>
                  <linearGradient id="uaGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff0b8" />
                    <stop offset="50%" stopColor="#d9a74a" />
                    <stop offset="100%" stopColor="#8a5e14" />
                  </linearGradient>
                  <radialGradient id="waxGlow" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#ffe89e" />
                    <stop offset="55%" stopColor="#c99332" />
                    <stop offset="100%" stopColor="#6e470b" />
                  </radialGradient>
                </defs>

                {/* Art Deco Corner Filigree */}
                <path
                  d="M16 42 L16 16 L42 16 M358 16 L384 16 L384 42 M16 208 L16 234 L42 234 M358 234 L384 234 L384 208"
                  fill="none"
                  stroke="url(#uaGold)"
                  strokeWidth="1.5"
                  strokeOpacity="0.6"
                />

                {/* Bottom & Side Envelope Folds */}
                <polygon
                  points="0,250 200,115 400,250"
                  fill="rgba(226, 184, 101, 0.05)"
                  stroke="url(#uaGold)"
                  strokeWidth="1"
                  strokeOpacity="0.35"
                />

                {/* Top Triangular Flap */}
                <polygon
                  points="0,0 200,142 400,0"
                  fill="rgba(45, 6, 15, 0.92)"
                  stroke="url(#uaGold)"
                  strokeWidth="1.5"
                  strokeOpacity="0.75"
                />

                {/* Central Golden Wax Seal */}
                <g className="origin-[200px_132px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
                  <circle
                    cx="200"
                    cy="132"
                    r="44"
                    fill="none"
                    stroke="url(#uaGold)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                    opacity="0.7"
                  />
                  <circle
                    cx="200"
                    cy="132"
                    r="36"
                    fill="url(#waxGlow)"
                    stroke="#fff3c4"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="200"
                    cy="132"
                    r="29"
                    fill="none"
                    stroke="#593806"
                    strokeWidth="1.2"
                    opacity="0.75"
                  />

                  {/* Subtle stamped rim highlight */}
                  <text
                    x="200"
                    y="141"
                    textAnchor="middle"
                    fill="#fff3c4"
                    fillOpacity="0.35"
                    fontSize="27"
                    fontWeight="900"
                    letterSpacing="-1.5"
                    transform="translate(0, 1)"
                    style={{
                      fontFamily: 'Georgia, "Palatino Linotype", "Times New Roman", serif',
                    }}
                  >
                    UA
                  </text>

                  {/* Bold stamped monogram */}
                  <text
                    x="200"
                    y="141"
                    textAnchor="middle"
                    fill="#1f0501"
                    stroke="#1f0501"
                    strokeWidth="0.9"
                    fontSize="27"
                    fontWeight="900"
                    letterSpacing="-1.5"
                    style={{
                      fontFamily: 'Georgia, "Palatino Linotype", "Times New Roman", serif',
                    }}
                  >
                    UA
                  </text>
                </g>
              </svg>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}