"use client";

import React from "react";

interface TopNavProps {
  curtainsOpen: boolean;
  onToggleCurtains: () => void;
  isFirstReleaseMode: boolean;
  onToggleReleaseMode: () => void;
  onOpenNotification: () => void;
}

export default function TopNav({
  curtainsOpen,
  onToggleCurtains,
  isFirstReleaseMode,
  onToggleReleaseMode,
  onOpenNotification,
}: TopNavProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between border-b border-[#e2b865]/20 bg-black/60 backdrop-blur-md transition-all">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <span className="text-lg sm:text-2xl font-cinzel font-black tracking-[0.25em] gold-text-gradient uppercase drop-shadow-md">
            Nuit Rouge
          </span>
          <span className="text-[9px] font-playfair italic text-[#e2b865]/70 tracking-widest -mt-1 hidden sm:block">
            Grand Theater • New Year 2026
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-cinzel tracking-[0.2em] text-[#e2b865]/80">
        <a href="#home" className="text-[#ffe2a0] font-bold border-b border-[#e2b865] pb-0.5">
          HOME
        </a>
        <a href="#tickets" className="hover:text-[#ffe2a0] transition-colors">
          TICKET
        </a>
        <a href="#event" className="hover:text-[#ffe2a0] transition-colors">
          EVENT
        </a>
        <a href="#venue" className="hover:text-[#ffe2a0] transition-colors">
          VENUE
        </a>
        <a href="#walls" className="hover:text-[#ffe2a0] transition-colors">
          WALLS
        </a>
        <a href="#portal" className="hover:text-[#ffe2a0] transition-colors">
          PORTAL
        </a>
      </nav>

      {/* Action Controls & Release Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Release Mode Switcher Pill */}
        <button
          onClick={onToggleReleaseMode}
          title="Toggle between First Release (Billboard only + secrets) and Full Reveal"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#e2b865]/50 bg-[#1e0309]/80 text-[#ffe2a0] hover:border-[#e2b865] text-[10px] sm:text-xs font-cinzel transition-all cursor-pointer shadow-sm"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
          <span className="font-semibold">
            {isFirstReleaseMode ? "RELEASE 1 : BILLBOARD ONLY" : "FULL PREVIEW"}
          </span>
        </button>

        {/* Curtain Toggle Button */}
        <button
          onClick={onToggleCurtains}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-[#fff] hover:border-[#e2b865] text-xs font-cinzel tracking-wider transition-colors cursor-pointer"
        >
          <span>{curtainsOpen ? "CLOSE CURTAINS" : "OPEN CURTAINS"}</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotification}
          className="w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer relative"
          title="Gala Notifications"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#e2b865]" />
        </button>

        {/* Red / Gold Pill Button: MAIN SCREEN */}
        <button className="px-3.5 sm:px-5 py-1 rounded-full font-cinzel font-bold text-xs tracking-widest uppercase bg-gradient-to-r from-[#7a0d1e] to-[#9b152b] text-[#ffeaa7] border border-[#e2b865]/60 shadow-[0_0_15px_rgba(155,21,43,0.5)] hover:scale-105 transition-all cursor-pointer">
          MAIN SCREEN
        </button>
      </div>
    </header>
  );
}
