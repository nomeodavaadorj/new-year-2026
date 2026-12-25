"use client";

import React, { useState, useEffect } from "react";
import { SecretItemData } from "./SecretFeatureSpot";
import CountdownBillboard from "./CountdownBillboard";
import SecretSantaModal from "./SecretSantaModal";

interface StageSceneProps {
  isFirstReleaseMode: boolean;
  onItemClick: (item: SecretItemData) => void;
  onOpenVenueMap: () => void;
  guestName: string;
}

const DEBUG_PLACEMENT = false;

interface LockedHotspotProps {
  item: SecretItemData;
  left: number; // % of the stage
  top: number; // % of the stage
  compact?: boolean;
}

function LockedHotspot({ item, left, top, compact = false }: LockedHotspotProps) {
  const tooltipAlign =
    left > 70 ? "right-0" : left < 20 ? "left-0" : "left-1/2 -translate-x-1/2";

  const size = compact ? "w-7 h-7" : "w-9 h-9";
  const iconSize = compact ? 13 : 16;

  return (
    <div
      className="absolute group pointer-events-auto"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        transform: "translate(-50%, -50%)",
        zIndex: 5,
      }}
      aria-label={`${item.title} is locked until ${item.unlockDate}`}
    >
      <span
        className={`relative ${size} rounded-full flex items-center justify-center border border-[#e2b865]/40 bg-[#14030a]/80 text-[#e2b865]/70 transition-colors duration-200 group-hover:border-[#e2b865]/70 group-hover:text-[#e2b865]`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      </span>

      {/* Tooltip on hover */}
      <span
        className={`pointer-events-none absolute bottom-full mb-2 ${tooltipAlign} whitespace-nowrap rounded-md border border-[#e2b865]/30 bg-[#14030a]/90 px-3 py-1.5 text-center opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
      >
        <span className="block text-[10px] font-cinzel font-black tracking-widest text-[#ffe2a0] uppercase">
          {item.title}
        </span>
        <span className="block text-[9px] font-cinzel tracking-wider text-[#e2b865]">
          Coming Soon
        </span>
      </span>
    </div>
  );
}

interface EnvelopeVipButtonProps {
  onClick: () => void;
  compact?: boolean;
}

function EnvelopeVipButton({ onClick, compact = false }: EnvelopeVipButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open VIP Pass Invitation"
      title="Open VIP Pass Invitation"
      className="group relative flex flex-col items-center cursor-pointer select-none focus:outline-none"
    >
      {/* Ambient gold glow */}
      <span className="pointer-events-none absolute -inset-2 rounded-xl bg-[#e2b865]/20 blur-md opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Envelope body */}
      <span
        className={`relative block overflow-hidden rounded-md border-2 border-[#e2b865] bg-gradient-to-b from-[#4a0b19] via-[#2b050e] to-[#170207] shadow-[0_6px_22px_rgba(0,0,0,0.85),0_0_16px_rgba(226,184,101,0.45)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95 ${compact ? "w-14 h-9" : "w-20 h-13"
          }`}
      >
        {/* Inner V-fold lines */}
        <svg
          viewBox="0 0 100 65"
          className="h-full w-full"
          preserveAspectRatio="none"
        >
          {/* Left & right pocket folds */}
          <polygon points="0,65 44,28 0,4" fill="#3a0814" stroke="#e2b865" strokeWidth="1.5" strokeOpacity="0.55" />
          <polygon points="100,65 56,28 100,4" fill="#3a0814" stroke="#e2b865" strokeWidth="1.5" strokeOpacity="0.55" />
          {/* Bottom pocket */}
          <polygon points="0,65 50,24 100,65" fill="#24040c" stroke="#e2b865" strokeWidth="1.5" strokeOpacity="0.7" />
        </svg>

        {/* Animated top envelope flap */}
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-[56%] origin-top transition-transform duration-300 ease-out group-hover:[transform:rotateX(160deg)]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <svg
            viewBox="0 0 100 40"
            className="h-full w-full"
            preserveAspectRatio="none"
          >
            <polygon
              points="0,0 100,0 50,38"
              fill="#5d1022"
              stroke="#e2b865"
              strokeWidth="2"
            />
          </svg>
        </span>

        {/* Gold wax seal */}
        <span className="absolute left-1/2 top-[54%] z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#fff0ba] bg-gradient-to-br from-[#ffe2a0] via-[#d4a349] to-[#8c621c] text-[8px] font-cinzel font-black text-[#26040b] shadow-[0_2px_6px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-110">
          ✦
        </span>
      </span>

      {/* Label pill */}
      <span className="mt-1.5 whitespace-nowrap rounded-full border border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 px-2.5 py-0.5 text-[8px] font-cinzel font-black tracking-widest text-[#ffe2a0] uppercase shadow-[0_0_14px_rgba(226,184,101,0.5)]">
        VIP PASS
      </span>
    </button>
  );
}

export default function StageScene({
  isFirstReleaseMode,
  onItemClick,
  onOpenVenueMap,
  guestName,
}: StageSceneProps) {
  // Live ticking countdown state
  const [timeLeft, setTimeLeft] = useState({
    days: 24,
    hours: 6,
    minutes: 42,
    seconds: 15,
  });

  // Zoom-in state for the Billboard
  const [isBillboardZoomed, setIsBillboardZoomed] = useState(false);

  // Secret Santa info modal
  const [isSantaOpen, setIsSantaOpen] = useState(false);

  useEffect(() => {
    const target = new Date("2026-12-28T17:00:00").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      let diff = target - now;

      if (diff <= 0 || isNaN(target)) {
        const fallbackTarget = now + (24 * 86400 + 6 * 3600 + 42 * 60 + 15) * 1000;
        diff = fallbackTarget - now;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 / 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close zoomed billboard on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsBillboardZoomed(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const padZero = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  const features: Record<string, SecretItemData> = {
    dressCode: {
      id: "dressCode",
      title: "Dress Code & Concept",
      subtitle: "Black Tie & Velvet Burgundy • Hollywood Oscars Concept",
      isLocked: false,
      unlockDate: "Now Available",
      iconType: "dresscode",
      teaserDescription:
        "The official party concept and dress code lookbook are now available! An awards night in the spirit of the Hollywood Oscars.",
    },
    voteNow: {
      id: "voteNow",
      badgeNumber: "1",
      title: "Vote Now",
      subtitle: "The Red Carpet Awards Gala",
      isLocked: false,
      unlockDate: "Now Available",
      iconType: "statue",
      teaserDescription:
        "Browse the official Red Carpet Award nominations and cast your single employee ballot via Outlook Forms.",
    },
    vipPass: {
      id: "vipPass",
      title: "VIP Pass",
      subtitle: "Digital Ticket & Boarding Pass",
      isLocked: false,
      iconType: "ticket",
      teaserDescription: `Personalized VIP invitation issued for ${guestName || "Our guest of honour"}.`,
    },
    secretSanta: {
      id: "secretSanta",
      badgeNumber: "5",
      title: "Secret Santa",
      subtitle: "Mystery Gift Mission",
      isLocked: false,
      unlockDate: "Now Available",
      iconType: "santagift",
      teaserDescription:
        "Draw your mystery recipient, keep it secret and surprise them at the party.",
    },
    menuDrinks: {
      id: "menuDrinks",
      badgeNumber: "4",
      title: "Party Agenda",
      subtitle: "Schedule & Seating Plan",
      isLocked: false,
      unlockDate: "Now Available",
      iconType: "champagne",
      teaserDescription:
        "View the full evening schedule and interactive seating plan for Maison Rouge.",
    },
    partyPlaylist: {
      id: "partyPlaylist",
      badgeNumber: "6",
      title: "Party Playlist",
      subtitle: "DJ Setlist",
      isLocked: false,
      unlockDate: "Now Available",
      iconType: "music",
      teaserDescription:
        "Search and suggest songs for the party playlist and vote W (Win) or L (Lose) on tracks picked by your colleagues.",
    },
  };

  const desktopLocks: { item: SecretItemData; left: number; top: number }[] = [];

  const mobileLocks: { item: SecretItemData; left: number; top: number }[] = [];

  // Debug helper: logs the clicked spot as percentages
  const handleDebugClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!DEBUG_PLACEMENT) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const l = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const t = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    console.log(`left: ${l}, top: ${t}`);
  };

  return (
    <div className="relative w-full h-full min-h-screen flex items-center justify-center select-none overflow-hidden bg-[#0c0106]">
      <div
        className="hidden md:flex relative w-full h-screen items-center justify-center overflow-hidden"
        onClick={handleDebugClick}
      >
        <img
          src="/assets/bg001.jpeg"
          alt="Nuit Rouge Stage Desktop Master"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        {/* LOCKED FEATURES — visible, hoverable, non-clickable */}
        {desktopLocks.map(({ item, left, top }) => (
          <LockedHotspot
            key={`desktop-lock-${item.id}`}
            item={item}
            left={left}
            top={top}
          />
        ))}

        {/* 1. HERO ACTIVE COUNTDOWN BILLBOARD */}
        <div
          onClick={() => setIsBillboardZoomed(true)}
          className="absolute rounded-lg cursor-zoom-in transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(226,184,101,0.7)] p-1.5"
          style={{
            left: "32.2%",
            top: "20%",
            width: "34.8%",
            height: "32%",
            zIndex: 25,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(24, 4, 10, 0.95) 0%, rgba(10, 1, 4, 0.98) 100%)",
            boxShadow:
              "inset 0 0 25px rgba(0,0,0,0.9), 0 0 30px rgba(226,184,101,0.3)",
          }}
          title=""
        >
          <CountdownBillboard />
        </div>

        {/* 2. AVAILABLE FEATURE: DRESS CODE & CONCEPT */}
        <div
          onClick={() => onItemClick(features.dressCode)}
          className="absolute cursor-pointer group"
          style={{ left: "10%", top: "88%", width: "12%", height: "20%", zIndex: 25 }}
          title="Click to view Dress Code & Party Concept"
        >
          <div className="absolute inset-0 rounded-full bg-[#e2b865]/0 filter blur-lg group-hover:bg-[#e2b865]/20 transition-colors pointer-events-none" />
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ zIndex: 30 }}
          >
            <div className="px-3 py-1 rounded-full border-2 border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 text-[#ffe2a0] shadow-[0_0_20px_rgba(226,184,101,0.6)] flex items-center gap-1.5 transition-transform group-hover:scale-105">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[9px] font-cinzel font-black tracking-widest uppercase">
                ✦ DRESS CODE & CONCEPT ✦
              </span>
            </div>
          </div>
        </div>

        {/* 3. AVAILABLE FEATURE: VOTE NOW */}
        <div
          onClick={() => onItemClick(features.voteNow)}
          className="absolute cursor-pointer group"
          style={{ left: "18%", top: "50%", width: "10%", height: "34%", zIndex: 25 }}
          title="Click to view Nominations & Vote Now"
        >
          <div className="absolute inset-0 rounded-full bg-[#e2b865]/0 filter blur-xl group-hover:bg-[#e2b865]/25 transition-colors pointer-events-none" />
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ zIndex: 30 }}
          >
            <div className="px-3 py-1 rounded-full border-2 border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 text-[#ffe2a0] shadow-[0_0_20px_rgba(226,184,101,0.6)] flex items-center gap-1.5 transition-transform group-hover:scale-105">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[9px] font-cinzel font-black tracking-widest uppercase">
                ✦ VOTE NOW ✦
              </span>
            </div>
          </div>
        </div>

        {/* 4. AVAILABLE FEATURE: PARTY PLAYLIST */}
        <div
          onClick={() => onItemClick(features.partyPlaylist)}
          className="absolute cursor-pointer group"
          style={{ left: "84%", top: "50%", width: "13%", height: "27%", zIndex: 25 }}
          title="Click to open Party Playlist & Vote W / L"
        >
          <div className="absolute inset-0 rounded-full bg-[#e2b865]/0 filter blur-xl group-hover:bg-[#e2b865]/25 transition-colors pointer-events-none" />
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ zIndex: 30 }}
          >
            <div className="px-3 py-1 rounded-full border-2 border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 text-[#ffe2a0] shadow-[0_0_20px_rgba(226,184,101,0.6)] flex items-center gap-1.5 transition-transform group-hover:scale-105">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[9px] font-cinzel font-black tracking-widest uppercase">
                ✦ PARTY PLAYLIST ✦
              </span>
            </div>
          </div>
        </div>

        {/* 5. AVAILABLE FEATURE: SECRET SANTA */}
        <div
          onClick={() => setIsSantaOpen(true)}
          className="absolute cursor-pointer group"
          style={{ left: "63%", top: "58%", width: "10%", height: "14%", zIndex: 25 }}
          title="Click to open Secret Santa"
        >
          <div className="absolute inset-0 rounded-full bg-[#e2b865]/0 filter blur-xl group-hover:bg-[#e2b865]/25 transition-colors pointer-events-none" />
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ zIndex: 30 }}
          >
            <div className="px-3 py-1 rounded-full border-2 border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 text-[#ffe2a0] shadow-[0_0_20px_rgba(226,184,101,0.6)] flex items-center gap-1.5 transition-transform group-hover:scale-105">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[9px] font-cinzel font-black tracking-widest uppercase">
                ✦ SECRET SANTA ✦
              </span>
            </div>
          </div>
        </div>

        {/* 6. AVAILABLE FEATURE: VIP PASS ENVELOPE BUTTON */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "62.5%", top: "86%", zIndex: 26 }}
        >
          <EnvelopeVipButton onClick={() => onItemClick(features.vipPass)} />
        </div>

        {/* 7. AVAILABLE FEATURE: PARTY AGENDA ON CHAMPAGNE TOWER */}
        <div
          onClick={() => onItemClick(features.menuDrinks)}
          className="absolute cursor-pointer group"
          style={{ left: "74%", top: "42%", width: "11%", height: "25%", zIndex: 25 }}
          title="Click to view Party Agenda & Seating Plan"
        >
          <div className="absolute inset-0 rounded-full bg-[#e2b865]/0 filter blur-xl group-hover:bg-[#e2b865]/25 transition-colors pointer-events-none" />
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap"
            style={{ zIndex: 30 }}
          >
            <div className="px-3 py-1 rounded-full border-2 border-[#e2b865] bg-gradient-to-r from-[#200409]/95 via-[#3d0812]/95 to-[#200409]/95 text-[#ffe2a0] shadow-[0_0_20px_rgba(226,184,101,0.6)] flex items-center gap-1.5 transition-transform group-hover:scale-105">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="text-[9px] font-cinzel font-black tracking-widest uppercase">
                ✦ PARTY AGENDA ✦
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="md:hidden relative w-full h-screen overflow-hidden flex items-center justify-center">
        <img
          src="/assets/bgmobile.jpg"
          alt="Nuit Rouge Mobile Stage Clean"
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />

        {/* LOCKED FEATURES (mobile) */}
        {mobileLocks.map(({ item, left, top }) => (
          <LockedHotspot
            key={`mobile-lock-${item.id}`}
            item={item}
            left={left}
            top={top}
            compact
          />
        ))}

        {/* 1. MOBILE HERO BILLBOARD */}
        <div
          onClick={() => setIsBillboardZoomed(true)}
          className="absolute rounded-lg cursor-zoom-in active:scale-95 transition-transform"
          style={{
            left: "12%",
            top: "10.2%",
            width: "76%",
            height: "24%",
            zIndex: 25,
          }}
          title=""
        >
          <CountdownBillboard />
        </div>

        {/* 2. MOBILE DRESS CODE */}
        <button
          onClick={() => onItemClick(features.dressCode)}
          className="absolute cursor-pointer"
          style={{ left: "8%", top: "74%", width: "24%", height: "22%", zIndex: 25 }}
        >
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#200409] to-[#3d0812] border-2 border-[#e2b865] text-[8px] text-[#ffe2a0] font-cinzel font-black block mx-auto text-center shadow-[0_0_15px_rgba(226,184,101,0.6)]">
            ✦ DRESS CODE ✦
          </span>
        </button>

        {/* 3. MOBILE VOTE NOW */}
        <button
          onClick={() => onItemClick(features.voteNow)}
          className="absolute cursor-pointer flex items-start justify-center"
          style={{ left: "5%", top: "56%", width: "20%", height: "22%", zIndex: 25 }}
        >
          <span className="-mt-2 px-2 py-1 rounded-full bg-gradient-to-r from-[#200409] to-[#3d0812] border-2 border-[#e2b865] text-[8px] text-[#ffe2a0] font-cinzel font-black whitespace-nowrap shadow-[0_0_15px_rgba(226,184,101,0.6)]">
            ✦ VOTE NOW ✦
          </span>
        </button>

        {/* 4. MOBILE PARTY PLAYLIST */}
        <button
          onClick={() => onItemClick(features.partyPlaylist)}
          className="absolute cursor-pointer flex flex-col items-center justify-center gap-1"
          style={{ left: "63%", top: "82%", width: "30%", height: "13%", zIndex: 25 }}
        >
          <span className="w-8 h-8 rounded-full bg-[#1a0409]/90 border border-[#e2b865] text-[#ffe2a0] flex items-center justify-center text-sm shadow-[0_0_16px_rgba(226,184,101,0.65)]">
            ♫
          </span>
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#200409] to-[#3d0812] border-2 border-[#e2b865] text-[8px] text-[#ffe2a0] font-cinzel font-black whitespace-nowrap shadow-[0_0_15px_rgba(226,184,101,0.6)]">
            ✦ PLAYLIST ✦
          </span>
        </button>

        {/* 5. MOBILE SECRET SANTA */}
        <button
          onClick={() => setIsSantaOpen(true)}
          className="absolute cursor-pointer flex items-center justify-center"
          style={{ left: "72%", top: "72%", width: "24%", height: "12%", zIndex: 25 }}
        >
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#200409] to-[#3d0812] border-2 border-[#e2b865] text-[8px] text-[#ffe2a0] font-cinzel font-black whitespace-nowrap shadow-[0_0_15px_rgba(226,184,101,0.6)]">
            ✦ SECRET SANTA ✦
          </span>
        </button>

        {/* 6. MOBILE VIP PASS ENVELOPE BUTTON */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "50%", top: "88%", zIndex: 26 }}
        >
          <EnvelopeVipButton
            compact
            onClick={() => onItemClick(features.vipPass)}
          />
        </div>

        {/* 7. MOBILE PARTY AGENDA ON CHAMPAGNE TOWER */}
        <button
          onClick={() => onItemClick(features.menuDrinks)}
          className="absolute cursor-pointer flex items-start justify-center"
          style={{ left: "72%", top: "45%", width: "26%", height: "20%", zIndex: 25 }}
        >
          <span className="-mt-2 px-2 py-1 rounded-full bg-gradient-to-r from-[#200409] to-[#3d0812] border-2 border-[#e2b865] text-[8px] text-[#ffe2a0] font-cinzel font-black whitespace-nowrap shadow-[0_0_15px_rgba(226,184,101,0.6)]">
            ✦ PARTY AGENDA ✦
          </span>
        </button>
      </div>

      {/* SECRET SANTA INFO MODAL */}
      <SecretSantaModal isOpen={isSantaOpen} onClose={() => setIsSantaOpen(false)} />

      {/* 4. CINEMATIC ZOOMED-IN BILLBOARD */}
      {isBillboardZoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg animate-fadeIn cursor-zoom-out"
          onClick={() => setIsBillboardZoomed(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl p-6 sm:p-10 bg-gradient-to-b from-[#24050d] via-[#120206] to-[#080103] border-3 border-[#e2b865] shadow-[0_0_80px_rgba(226,184,101,0.5),0_30px_90px_rgba(0,0,0,0.98)] cursor-default text-center animate-scaleUp overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsBillboardZoomed(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full border border-[#e2b865]/60 bg-black/70 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer text-sm font-bold shadow-lg"
              title="Close Zoom"
            >
              ✕
            </button>

            <h1
              className="mb-2"
              style={{
                marginTop: 0,
                fontFamily:
                  "'Edwardian Script ITC', 'Snell Roundhand', 'Palace Script MT', 'Kunstler Script', 'Pinyon Script', cursive",
                fontSize: "clamp(2.75rem, 6vw, 5rem)",
                lineHeight: 1.2,
                fontWeight: 600,
                letterSpacing: "0.02em",
                textTransform: "none",
                whiteSpace: "nowrap",
                background:
                  "linear-gradient(180deg, #fff2c6 0%, #e5be70 55%, #b5893e 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                WebkitTextStroke: "0.6px #e5be70",
                filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.9))",
              }}
            >
              "Nuit Rouge"
            </h1>
            <p className="text-xs sm:text-sm font-playfair italic text-[#e7cf9e]/90 tracking-widest mb-6">
              New Year Party 2026
            </p>

            <div className="w-full py-1.5 px-4 mb-6 rounded-full bg-black/60 border border-[#e2b865]/40 flex justify-between items-center shadow-inner">
              {[...Array(20)].map((_, i) => (
                <div
                  key={`zoom-bulb-${i}`}
                  className={`w-2.5 h-2.5 rounded-full bg-[#ffe2a0] border border-[#a8802f] ${i % 2 === 0 ? "marquee-bulb-a" : "marquee-bulb-b"
                    }`}
                />
              ))}
            </div>

            <div className="my-6 p-4 sm:p-6 rounded-2xl bg-gradient-to-b from-[#180309] to-[#0c0106] border-2 border-[#e2b865]/50 shadow-inner">
              <div className="flex items-center justify-center gap-2 sm:gap-4 text-3xl sm:text-5xl md:text-6xl font-cinzel font-black text-[#ffe2a0] drop-shadow-[0_0_20px_rgba(255,226,160,0.7)]">
                <span className="text-[#e2b865] text-xl sm:text-3xl mr-1">—</span>

                <div className="flex flex-col items-center">
                  <span>{timeLeft.days}</span>
                  <span className="text-[10px] sm:text-xs font-sans-clean font-semibold tracking-[0.2em] text-[#cdb9a0] -mt-1 uppercase">
                    DAYS
                  </span>
                </div>

                <span className="text-[#e2b865] text-2xl sm:text-4xl -mt-4">:</span>

                <div className="flex flex-col items-center">
                  <span>{padZero(timeLeft.hours)}</span>
                  <span className="text-[10px] sm:text-xs font-sans-clean font-semibold tracking-[0.2em] text-[#cdb9a0] -mt-1 uppercase">
                    HOURS
                  </span>
                </div>

                <span className="text-[#e2b865] text-2xl sm:text-4xl -mt-4">:</span>

                <div className="flex flex-col items-center">
                  <span>{padZero(timeLeft.minutes)}</span>
                  <span className="text-[10px] sm:text-xs font-sans-clean font-semibold tracking-[0.2em] text-[#cdb9a0] -mt-1 uppercase">
                    MINS
                  </span>
                </div>

                <span className="text-[#e2b865] text-2xl sm:text-4xl -mt-4">:</span>

                <div className="flex flex-col items-center">
                  <span className="text-[#fff0ba]">{padZero(timeLeft.seconds)}</span>
                  <span className="text-[10px] sm:text-xs font-sans-clean font-semibold tracking-[0.2em] text-[#cdb9a0] -mt-1 uppercase">
                    SECS
                  </span>
                </div>

                <span className="text-[#e2b865] text-xl sm:text-3xl ml-1">—</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-cinzel text-[#e2b865] mb-4">
              <span className="opacity-40">•</span>
              <span className="tracking-wider">28 DECEMBER 2026, 17:00</span>
              <span className="opacity-40">•</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}