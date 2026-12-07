"use client";

import React, { useState, useEffect, useId } from "react";
import { AWARD_NOMINATIONS, OUTLOOK_VOTE_FORM_URL } from "@/lib/nominations";

interface VoteNowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const VOTE_DEADLINE = new Date("2026-12-14T23:59:59+08:00").getTime();
const DAY_MS = 24 * 60 * 60 * 1000;

function getTimeLeft(now: number) {
  const diff = Math.max(0, VOTE_DEADLINE - now);
  return {
    diff,
    days: Math.floor(diff / DAY_MS),
    hours: Math.floor((diff % DAY_MS) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

const NOMINATION_EMOJI: Record<string, string> = {
  "human-meme": "🤣",
  "best-duo": "👯",
  "peoples-choice": "🫶",
  "after-party-mvp": "🎤",
  "undercover-superstar": "🕶️",
  "office-therapist": "🛋️",
  "husband-material": "🤵",
  "wife-material": "👰",
};

function TrophyIcon({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const goldBody = `gold-body-${uid}`;
  const goldHighlight = `gold-hi-${uid}`;
  const goldShadow = `gold-sh-${uid}`;
  const pedestal = `pedestal-${uid}`;

  return (
    <svg viewBox="0 0 48 80" className={className} aria-hidden="true" fill="none">
      <defs>
        {/* Main 24k gold metallic gradient */}
        <linearGradient id={goldBody} x1="12" y1="6" x2="36" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff4c8" />
          <stop offset="28%" stopColor="#f2cf7e" />
          <stop offset="65%" stopColor="#c99638" />
          <stop offset="100%" stopColor="#7a5210" />
        </linearGradient>

        {/* Rim light / specular reflection */}
        <linearGradient id={goldHighlight} x1="14" y1="8" x2="30" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#ffe7a3" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Deep bronze shadow for torso & sword relief */}
        <linearGradient id={goldShadow} x1="24" y1="15" x2="24" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6b4408" />
          <stop offset="50%" stopColor="#8a5a12" />
          <stop offset="100%" stopColor="#4f3104" />
        </linearGradient>

        {/* Black stepped pedestal */}
        <linearGradient id={pedestal} x1="10" y1="64" x2="38" y2="79" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b3532" />
          <stop offset="40%" stopColor="#171210" />
          <stop offset="100%" stopColor="#070505" />
        </linearGradient>
      </defs>

      {/* Black Stepped Pedestal Base */}
      <rect x="10" y="72.5" width="28" height="5.5" rx="2.5" fill={`url(#${pedestal})`} stroke="#e2b865" strokeOpacity="0.35" strokeWidth="0.6" />
      <rect x="13.5" y="66.5" width="21" height="6.5" rx="2" fill={`url(#${pedestal})`} stroke="#e2b865" strokeOpacity="0.3" strokeWidth="0.6" />
      {/* Gold plaque accent on pedestal */}
      <rect x="18" y="68.5" width="12" height="2.4" rx="0.8" fill={`url(#${goldBody})`} opacity="0.85" />

      {/* Film Reel Collar (5 holes ring) */}
      <rect x="16" y="62.5" width="16" height="4.2" rx="1.6" fill={`url(#${goldBody})`} />
      <circle cx="19" cy="64.6" r="0.85" fill="#5c3b07" />
      <circle cx="21.5" cy="64.6" r="0.85" fill="#5c3b07" />
      <circle cx="24" cy="64.6" r="0.85" fill="#5c3b07" />
      <circle cx="26.5" cy="64.6" r="0.85" fill="#5c3b07" />
      <circle cx="29" cy="64.6" r="0.85" fill="#5c3b07" />

      {/* Feet / Ankles base */}
      <path d="M19.5 62.5 L20.5 59.5 H27.5 L28.5 62.5 Z" fill={`url(#${goldBody})`} />

      {/* Head & Neck */}
      <rect x="22.3" y="13" width="3.4" height="3.2" rx="1" fill={`url(#${goldBody})`} />
      <ellipse cx="24" cy="9.2" rx="4.2" ry="4.9" fill={`url(#${goldBody})`} />
      {/* Brow / nose ridge */}
      <path d="M23.5 6.2 V11.5" stroke="#fff6d6" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />

      {/* Sculpted Torso, Shoulders, Hips & Legs */}
      <path
        d="M15.2 18.2
           C16.8 15.8, 20.5 15.3, 24 15.3
           C27.5 15.3, 31.2 15.8, 32.8 18.2
           L30.2 31.5
           L28.4 39.5
           L27.2 60
           H24.6
           L24 41.5
           L23.4 60
           H20.8
           L19.6 39.5
           L17.8 31.5
           Z"
        fill={`url(#${goldBody})`}
      />

      {/* Bent Arms holding the sword across chest */}
      <path
        d="M15.4 18.3
           C13.6 21.5, 13.8 25.5, 16.5 28.2
           L22.2 30.8
           L22.6 28.2
           L17.8 25.6
           C16.6 24.1, 16.6 21.6, 17.6 19.6
           Z"
        fill={`url(#${goldBody})`}
      />
      <path
        d="M32.6 18.3
           C34.4 21.5, 34.2 25.5, 31.5 28.2
           L25.8 30.8
           L25.4 28.2
           L30.2 25.6
           C31.4 24.1, 31.4 21.6, 30.4 19.6
           Z"
        fill={`url(#${goldBody})`}
      />

      {/* Specular Left-Edge Highlight on Body & Head */}
      <path
        d="M21.2 6.2 C19.8 8.2, 20.2 11.4, 21.8 13
           M16.5 17.8 L19.2 31 L21.4 59"
        stroke={`url(#${goldHighlight})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Crusader Sword held vertically */}
      {/* Pommel & Grip */}
      <circle cx="24" cy="24.2" r="1.4" fill={`url(#${goldShadow})`} />
      <rect x="23.2" y="25" width="1.6" height="4.2" rx="0.6" fill={`url(#${goldShadow})`} />
      {/* Crossguard */}
      <rect x="20.4" y="29" width="7.2" height="1.7" rx="0.8" fill={`url(#${goldShadow})`} />
      {/* Long Blade down to feet */}
      <path
        d="M23.1 30.7 H24.9 L24.5 58.2 L24 59.6 L23.5 58.2 Z"
        fill={`url(#${goldShadow})`}
      />
      {/* Bright edge glint on sword */}
      <line x1="23.7" y1="31.2" x2="23.7" y2="57.5" stroke="#fff2c2" strokeWidth="0.55" opacity="0.75" />
    </svg>
  );
}

// One countdown unit (e.g. "03 / DAYS")
function TimeBox({
  value,
  label,
  urgent,
}: {
  value: string;
  label: string;
  urgent: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`min-w-[46px] sm:min-w-[54px] px-2 py-1.5 rounded-lg border text-center font-cinzel font-black text-lg sm:text-xl tabular-nums leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${urgent
          ? "bg-gradient-to-b from-[#7a1230] to-[#3d0716] border-rose-400/60 text-rose-100"
          : "bg-gradient-to-b from-[#3a0d1a] to-[#1a050a] border-[#e2b865]/50 text-[#ffe9b3]"
          }`}
      >
        {value}
      </div>
      <span className="mt-1 text-[9px] font-cinzel tracking-[0.18em] uppercase text-[#cdb9a0]/75">
        {label}
      </span>
    </div>
  );
}

export default function VoteNowModal({ isOpen, onClose }: VoteNowModalProps) {
  const [copied, setCopied] = useState(false);

  // null until mounted, so server and client markup match
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isOpen]);

  if (!isOpen) return null;

  const timeLeft = now === null ? null : getTimeLeft(now);
  const isClosed = timeLeft !== null && timeLeft.diff === 0;
  const isUrgent = timeLeft !== null && !isClosed && timeLeft.diff < DAY_MS;

  const hasFormUrl = Boolean(OUTLOOK_VOTE_FORM_URL);

  const handleCopyLink = async () => {
    if (!OUTLOOK_VOTE_FORM_URL) return;
    try {
      await navigator.clipboard.writeText(OUTLOOK_VOTE_FORM_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div
        style={{
          background: "rgb(16, 8, 8)",
        }}
        className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border-2 border-[#e2b865] shadow-[0_0_70px_rgba(226,184,101,0.35)] overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close Vote Now modal"
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header */}
        <div className="px-4 pt-6 pb-4 text-center border-b border-[#e2b865]/20 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#ffe2a0] text-[10px] font-cinzel tracking-[0.2em] uppercase mb-2">
            <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping" />
            <span>UA Oscars</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient uppercase">
            Vote Now
          </h3>
          <p className="text-xs sm:text-sm font-playfair italic text-[#e7cf9e]/85 mt-0.5">
            Nuit Rouge 2026 Award Nominations
          </p>
        </div>

        {/* Countdown strip */}
        <div
          className={`px-4 py-3 border-b shrink-0 text-center ${isClosed
            ? "bg-black/60 border-[#e2b865]/20"
            : isUrgent
              ? "bg-rose-950/50 border-rose-400/30"
              : "bg-black/35 border-[#e2b865]/20"
            }`}
        >
          {isClosed ? (
            <p className="text-xs sm:text-sm font-cinzel font-bold tracking-[0.15em] uppercase text-[#e7cf9e]">
              Санал өгөх хугацаа дууслаа · Voting closed
            </p>
          ) : (
            <>
              <p
                className={`text-[10px] font-cinzel font-bold tracking-[0.22em] uppercase mb-2 ${isUrgent ? "text-rose-200" : "text-[#e2b865]"
                  }`}
              >
                {isUrgent ? "⏳ Last day to vote" : "Voting closes in"}
              </p>

              <div className="flex items-start justify-center gap-1.5 sm:gap-2.5">
                <TimeBox
                  value={timeLeft ? pad(timeLeft.days) : "--"}
                  label="Days"
                  urgent={isUrgent}
                />
                <span className="pt-1.5 text-lg font-cinzel font-bold text-[#e2b865]/60">:</span>
                <TimeBox
                  value={timeLeft ? pad(timeLeft.hours) : "--"}
                  label="Hours"
                  urgent={isUrgent}
                />
                <span className="pt-1.5 text-lg font-cinzel font-bold text-[#e2b865]/60">:</span>
                <TimeBox
                  value={timeLeft ? pad(timeLeft.minutes) : "--"}
                  label="Min"
                  urgent={isUrgent}
                />
                <span className="pt-1.5 text-lg font-cinzel font-bold text-[#e2b865]/60">:</span>
                <TimeBox
                  value={timeLeft ? pad(timeLeft.seconds) : "--"}
                  label="Sec"
                  urgent={isUrgent}
                />
              </div>

              <p className="mt-2 text-[10px] font-sans-clean text-[#cdb9a0]/75">
                Дуусах хугацаа: 12-р сарын 14, 23:59
              </p>
            </>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5 no-scrollbar">
          {/* Outlook / Microsoft Forms 1-Vote-Per-Employee Card */}
          <div className="rounded-xl p-4 bg-black/45 border border-[#e2b865]/45 shadow-[inset_0_0_25px_rgba(226,184,101,0.08)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-left space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-cinzel font-bold tracking-wider text-emerald-300 uppercase">
                    1 Person • 1 Vote
                  </span>
                </div>
                <p className="text-xs text-[#f0e6d6]/90 font-sans-clean leading-relaxed">
                  1 хүн 1 л удаа санал өгөх бөгөөд та{" "}
                  <strong className="text-[#ffe2a0]">өөрийн цорын ганц үнэт саналаа</strong>,
                  байгууллагын мэйлээрээ нэвтрэн{" "}
                  <strong className="text-[#ffe2a0]">Microsoft Forms</strong>{" "}
                  дээр доорх линкээр санал хүсэлтээ өгөх юм аа.
                </p>
              </div>

              {isClosed ? (
                <div className="shrink-0 text-left sm:text-right">
                  <span className="inline-block px-3.5 py-2 rounded-full border border-[#e2b865]/30 bg-[#1a050a] text-[#cdb9a0] font-cinzel font-bold text-[10px] tracking-wider uppercase cursor-not-allowed">
                    Voting Closed
                  </span>
                </div>
              ) : hasFormUrl ? (
                <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                  <a
                    href={OUTLOOK_VOTE_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f2cf7e] via-[#e2b865] to-[#b68934] text-[#140307] font-cinzel font-black text-xs tracking-wider uppercase shadow-[0_0_24px_rgba(226,184,101,0.45)] hover:scale-[1.03] transition-transform"
                  >
                    <span>Vote on Outlook Forms</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="text-[10px] font-sans-clean text-[#e2b865]/80 hover:text-[#ffe2a0] underline cursor-pointer self-center sm:self-end"
                  >
                    {copied ? "✓ Link copied" : "Copy form link"}
                  </button>
                </div>
              ) : (
                <div className="shrink-0 text-left sm:text-right">
                  <span className="inline-block px-3.5 py-2 rounded-full border border-[#e2b865]/40 bg-[#1a050a] text-[#e2b865] font-cinzel font-bold text-[10px] tracking-wider uppercase">
                    Outlook Form Link Pending
                  </span>
                  <p className="text-[10px] text-[#cdb9a0]/70 font-sans-clean mt-1">
                    Set <code className="text-[#ffe2a0]">VOTE_FORM_URL</code>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Nominations Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-cinzel font-bold tracking-[0.2em] text-[#ffe2a0] uppercase">
                ✦ Award Nominations &amp; Criteria
              </h4>
              <span className="text-[11px] font-sans-clean text-[#cdb9a0]/75">
                {AWARD_NOMINATIONS.length} Categories
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AWARD_NOMINATIONS.map((nom) => (
                <div
                  key={nom.id}
                  className="group relative overflow-hidden rounded-xl border border-[#e2b865]/30 bg-gradient-to-b from-[#2a0812]/90 to-black/60 hover:border-[#e2b865]/70 hover:shadow-[0_0_28px_rgba(226,184,101,0.25)] transition-all duration-300 text-left flex flex-col"
                >
                  {/* Spotlight header */}
                  <div className="flex items-center gap-3.5 px-3.5 pt-3.5 pb-3 bg-[radial-gradient(ellipse_at_20%_0%,rgba(242,207,126,0.3),transparent_65%)]">
                    <div className="relative shrink-0">
                      <TrophyIcon className="w-11 h-[72px] drop-shadow-[0_0_10px_rgba(226,184,101,0.55)] group-hover:scale-105 transition-transform duration-300" />
                      <span className="absolute -bottom-1 -right-2.5 w-7 h-7 rounded-full bg-[#1a050a] border border-[#e2b865]/60 flex items-center justify-center text-sm shadow-[0_0_8px_rgba(0,0,0,0.6)]">
                        {NOMINATION_EMOJI[nom.id] ?? "★"}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded bg-[#e2b865]/15 border border-[#e2b865]/35 text-[10px] font-cinzel font-bold text-[#ffe2a0] tracking-widest">
                        AWARD {nom.number}
                      </span>
                      <h5 className="mt-1 text-sm font-cinzel font-bold text-[#ffe9b3] tracking-wide leading-snug">
                        {nom.title}
                      </h5>
                      <p className="text-[10px] font-playfair italic text-[#e7cf9e]/75">
                        {nom.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="px-3.5 pb-3.5 flex-1 flex flex-col justify-between gap-2">
                    <p className="text-xs font-sans-clean text-[#f0e6d6]/80 leading-relaxed">
                      {nom.description}
                    </p>
                    {/* <div className="pt-2 border-t border-[#e2b865]/15 text-[10px] font-sans-clean text-[#e2b865]/85">
                      <span className="font-semibold text-[#ffe2a0]">Focus:</span>{" "}
                      {nom.criteria}
                    </div> */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#e2b865]/20 bg-black/40 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] font-sans-clean text-[#cdb9a0]/75 hidden sm:inline">
            Саналаа өгөхөөс өмнө номинацуудтай сайтар танилцана уу. Баярлалаа 🧚🏻‍♀️.
          </span>
          <button
            onClick={onClose}
            className="ml-auto px-5 py-2 rounded-full border border-[#e2b865]/50 text-[#ffe2a0] hover:bg-[#e2b865]/15 font-cinzel font-bold text-[11px] tracking-widest uppercase transition-colors cursor-pointer"
          >
            Return to Stage
          </button>
        </div>
      </div>
    </div>
  );
}