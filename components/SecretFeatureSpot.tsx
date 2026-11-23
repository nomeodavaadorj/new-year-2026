"use client";

import React from "react";

export interface SecretItemData {
  id: string;
  badgeNumber?: string;
  title: string;
  subtitle: string;
  isLocked: boolean;
  unlockDate?: string;
  iconType: "statue" | "dresscode" | "ticket" | "santagift" | "champagne" | "music" | "kudos";
  teaserDescription: string;
  positionClasses?: string;
}

interface SecretFeatureSpotProps {
  item: SecretItemData;
  onClick: (item: SecretItemData) => void;
  isFirstReleaseMode: boolean;
}

export default function SecretFeatureSpot({
  item,
  onClick,
  isFirstReleaseMode,
}: SecretFeatureSpotProps) {
  // Whether to show the secret / "??" / locked overlay
  const isHidden = isFirstReleaseMode && item.isLocked;

  // Render bespoke SVG visual according to item type
  const renderItemVisual = () => {
    switch (item.iconType) {
      case "statue":
        // Golden Oscar / Statuette on black pedestal
        return (
          <div className="flex flex-col items-center">
            {/* Statuette Silhouette or Gold Statue */}
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-50 blur-[0.6px]" : "brightness-100"}`}>
              <svg width="44" height="110" viewBox="0 0 50 120" fill="none" className="drop-shadow-[0_0_15px_rgba(255,215,90,0.6)]">
                {/* Head */}
                <circle cx="25" cy="18" r="8" fill="url(#goldGradient)" />
                {/* Torso & Sword/Ribbon */}
                <path d="M19 28 C16 35 15 50 16 65 L34 65 C35 50 34 35 31 28 Z" fill="url(#goldGradient)" />
                {/* Slender legs */}
                <path d="M20 65 L21 95 L29 95 L30 65 Z" fill="url(#goldGradient)" />
                {/* Pedestal Top */}
                <rect x="14" y="95" width="22" height="6" rx="2" fill="url(#goldGradient)" />
                {/* Pedestal Base */}
                <rect x="10" y="101" width="30" height="14" rx="3" fill="#1f1816" stroke="#b88d36" strokeWidth="1.5" />
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff2be" />
                    <stop offset="50%" stopColor="#dfb76c" />
                    <stop offset="100%" stopColor="#7a5518" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Shrouded mystery question mark overlay when locked */}
              {isHidden && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-9 h-9 rounded-full bg-black/80 border border-[#dfb76c] flex items-center justify-center text-[#ffdd86] font-cinzel font-black text-lg shadow-[0_0_20px_rgba(223,183,108,0.7)] animate-pulse">
                    ?
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "champagne":
        // Champagne Coupe Tower on Mobile Bar Cart
        return (
          <div className="flex flex-col items-center">
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-50 blur-[0.6px]" : "brightness-100"}`}>
              <svg width="74" height="96" viewBox="0 0 80 100" fill="none" className="drop-shadow-[0_0_12px_rgba(255,215,90,0.5)]">
                {/* Cart Roof / Glasses Pyramid */}
                <path d="M38 12 L42 12 L40 8 Z" fill="#ffeaa7" />
                {/* Middle tier cups */}
                <path d="M32 20 L48 20 L46 16 L34 16 Z" fill="#ffeaa7" opacity="0.9" />
                {/* Lower tier cups */}
                <path d="M24 28 L56 28 L54 24 L26 24 Z" fill="#ffeaa7" opacity="0.9" />
                {/* Cart Body */}
                <rect x="18" y="36" width="44" height="26" rx="2" fill="#20110b" stroke="#dfb76c" strokeWidth="1.5" />
                {/* Cart Small Bulbs */}
                <circle cx="22" cy="40" r="1.5" fill="#fff1c4" />
                <circle cx="32" cy="40" r="1.5" fill="#fff1c4" />
                <circle cx="48" cy="40" r="1.5" fill="#fff1c4" />
                <circle cx="58" cy="40" r="1.5" fill="#fff1c4" />
                {/* Wheels */}
                <circle cx="28" cy="74" r="12" stroke="#dfb76c" strokeWidth="1.5" fill="none" />
                <circle cx="28" cy="74" r="2" fill="#dfb76c" />
                <circle cx="58" cy="74" r="8" stroke="#dfb76c" strokeWidth="1.5" fill="none" />
                <circle cx="58" cy="74" r="2" fill="#dfb76c" />
              </svg>

              {isHidden && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-9 h-9 rounded-full bg-black/80 border border-[#dfb76c] flex items-center justify-center text-[#ffdd86] font-cinzel font-black text-lg shadow-[0_0_20px_rgba(223,183,108,0.7)] animate-pulse">
                    ?
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "santagift":
        // Movie Clapperboard & Wax-Sealed Gold Envelope
        return (
          <div className="flex flex-col items-center">
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-50 blur-[0.6px]" : "brightness-100"}`}>
              <svg width="68" height="60" viewBox="0 0 70 65" fill="none" className="drop-shadow-[0_0_10px_rgba(223,183,108,0.5)]">
                {/* Clapperboard base */}
                <rect x="6" y="24" width="32" height="24" rx="2" fill="#1b1716" stroke="#cfa44c" strokeWidth="1" />
                {/* Clapper stripes top */}
                <rect x="6" y="16" width="32" height="7" rx="1" fill="#2d221c" stroke="#cfa44c" strokeWidth="1" />
                <line x1="12" y1="16" x2="16" y2="23" stroke="#dfb76c" strokeWidth="2" />
                <line x1="22" y1="16" x2="26" y2="23" stroke="#dfb76c" strokeWidth="2" />
                {/* Gold Envelope */}
                <rect x="28" y="26" width="34" height="22" rx="2" fill="#d8ab4b" stroke="#7e5314" strokeWidth="1" />
                <path d="M28 26 L45 38 L62 26" fill="none" stroke="#8d5f19" strokeWidth="1.5" />
                {/* Red Wax Seal */}
                <circle cx="45" cy="38" r="4" fill="#880e1b" stroke="#f6c770" strokeWidth="1" />
              </svg>

              {isHidden && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-black/80 border border-[#dfb76c] flex items-center justify-center text-[#ffdd86] font-cinzel font-black text-base shadow-[0_0_18px_rgba(223,183,108,0.7)] animate-pulse">
                    ?
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "music":
        // Vintage Gramophone + Modern DJ Turntable
        return (
          <div className="flex flex-col items-center">
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-50 blur-[0.6px]" : "brightness-100"}`}>
              <svg width="68" height="64" viewBox="0 0 70 65" fill="none" className="drop-shadow-[0_0_10px_rgba(223,183,108,0.5)]">
                {/* Brass Gramophone Horn */}
                <path d="M18 12 C28 4 40 8 42 22 L24 26 Z" fill="url(#goldGradient)" opacity="0.9" />
                {/* Stand / DJ Deck */}
                <rect x="14" y="32" width="46" height="24" rx="3" fill="#1b1210" stroke="#cfa44c" strokeWidth="1.5" />
                {/* Turntables */}
                <circle cx="28" cy="44" r="7" fill="#111" stroke="#dfb76c" strokeWidth="1" />
                <circle cx="46" cy="44" r="7" fill="#111" stroke="#dfb76c" strokeWidth="1" />
              </svg>

              {isHidden && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-black/80 border border-[#dfb76c] flex items-center justify-center text-[#ffdd86] font-cinzel font-black text-base shadow-[0_0_18px_rgba(223,183,108,0.7)] animate-pulse">
                    ?
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "ticket":
        // Gold VIP Pass / Envelope
        return (
          <div className="flex flex-col items-center">
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-50 blur-[0.6px]" : "brightness-100"}`}>
              <div className="w-32 sm:w-40 py-2 px-3 rounded-lg bg-gradient-to-r from-[#2c090e] via-[#4a0d16] to-[#200408] border border-[#dfb76c] shadow-[0_0_20px_rgba(223,183,108,0.3)] flex items-center justify-between">
                <div>
                  <div className="text-[8px] sm:text-[9px] font-cinzel font-bold text-[#dfb76c] tracking-widest uppercase">
                    VIP Pass
                  </div>
                  <div className="text-[7px] text-[#e7cf9e]/80 font-mono">
                    {isHidden ? "••••••••" : "JANE DOE - VIP"}
                  </div>
                </div>
                {/* QR code mock */}
                <div className="w-6 h-6 bg-[#dfb76c]/20 border border-[#dfb76c]/60 rounded p-0.5 flex flex-wrap gap-0.5">
                  <div className="w-2 h-2 bg-[#dfb76c]" />
                  <div className="w-2 h-2 bg-[#dfb76c]" />
                  <div className="w-2 h-2 bg-[#dfb76c]" />
                </div>
              </div>

              {isHidden && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="px-2 py-0.5 rounded bg-black/90 border border-[#dfb76c] text-[10px] text-[#fce29d] font-cinzel font-bold tracking-widest animate-pulse">
                    ?? CLASSIFIED ??
                  </span>
                </div>
              )}
            </div>
          </div>
        );

      case "dresscode":
        // Lightbox Sign: DRESS CODE
        return (
          <div className="flex flex-col items-center">
            <div className={`relative transition-all duration-300 ${isHidden ? "brightness-60 blur-[0.5px]" : "brightness-100"}`}>
              <div className="px-3 py-1.5 rounded bg-[#1c120f] border border-[#dfb76c] shadow-[0_0_15px_rgba(223,183,108,0.3)] text-center">
                <span className="text-[10px] sm:text-[11px] font-cinzel font-bold tracking-[0.2em] text-[#f8e1a1]">
                  {isHidden ? "? DRESS CODE ?" : "DRESS CODE"}
                </span>
              </div>

              {isHidden && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="w-5 h-5 rounded-full bg-red-900 border border-[#dfb76c] text-[10px] font-bold text-white flex items-center justify-center shadow-lg">
                    🔒
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "kudos":
        // Walk of Fame Star
        return (
          <div className="flex flex-col items-center">
            <div className="relative">
              <svg width="42" height="42" viewBox="0 0 40 40" className="star-glow">
                <polygon
                  points="20,2 25,14 38,14 28,22 32,35 20,27 8,35 12,22 2,14 15,14"
                  fill="#dfb76c"
                  stroke="#fff0ba"
                  strokeWidth="1"
                />
                {isHidden && (
                  <text x="20" y="24" textAnchor="middle" fill="#2d050a" fontSize="13" fontWeight="900" fontFamily="sans-serif">
                    ?
                  </text>
                )}
              </svg>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      onClick={() => onClick(item)}
      className="group relative cursor-pointer flex flex-col items-center transition-transform hover:scale-105 active:scale-95 select-none"
    >
      {/* Visual Badge Callout matching reference image: "VOTE NOW 1", "MENU & DRINKS 4", etc. */}
      <div className="relative mb-2">
        <div
          className={`px-3 py-1.5 rounded-full border shadow-xl flex items-center gap-1.5 backdrop-blur-md transition-all duration-300 ${isHidden
              ? "bg-[#250308]/90 border-[#dfb76c]/50 text-[#f5d58a] mystery-shimmer"
              : "bg-black/85 border-[#dfb76c] text-[#dfb76c] shadow-[0_0_15px_rgba(223,183,108,0.4)]"
            }`}
        >
          {/* Badge Number (e.g. 1, 4, 5, 6) or Question mark */}
          {item.badgeNumber && (
            <span className="w-4 h-4 rounded-full bg-[#dfb76c] text-[#1f0307] text-[9px] font-bold flex items-center justify-center font-sans-clean">
              {isHidden ? "?" : item.badgeNumber}
            </span>
          )}

          <span className="text-[10px] sm:text-[11px] font-cinzel font-bold tracking-[0.15em] uppercase">
            {isHidden ? `?? ${item.title} ??` : item.title}
          </span>

          {/* Locked status indicator tag */}
          {isHidden && (
            <span className="text-[9px] bg-red-950/80 text-[#ffd580] px-1.5 py-0.2 rounded border border-[#dfb76c]/40 font-mono">
              SECRET
            </span>
          )}
        </div>

        {/* Small downward pointer triangle for the badge */}
        <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-[#dfb76c] mx-auto -mt-[1px]" />
      </div>

      {/* The Visual Object */}
      {renderItemVisual()}

      {/* Hover Teaser Tooltip */}
      <div className="absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-30">
        <span className="text-[10px] font-sans-clean font-semibold tracking-wider text-[#ffe39f] bg-black/90 px-2.5 py-1 rounded-full border border-[#dfb76c]/40 shadow-lg">
          {isHidden ? "🔒 Tap to view secret teaser" : "✦ Tap to view details"}
        </span>
      </div>
    </div>
  );
}
