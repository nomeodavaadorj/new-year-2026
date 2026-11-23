"use client";

import React from "react";

interface MobileBottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onOpenVenue: () => void;
  onOpenNotification: () => void;
}

export default function MobileBottomNav({
  activeTab,
  onTabChange,
  onOpenVenue,
  onOpenNotification,
}: MobileBottomNavProps) {
  return (
    <nav className="lg:hidden fixed bottom-3 inset-x-4 z-40 h-14 rounded-full bg-black/85 backdrop-blur-lg border border-[#dfb76c]/40 shadow-[0_10px_30px_rgba(0,0,0,0.9)] flex items-center justify-around px-4">
      {/* Home Icon */}
      <button
        onClick={() => onTabChange("home")}
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activeTab === "home" ? "text-[#ffe099]" : "text-[#dfb76c]/60 hover:text-[#dfb76c]"
        }`}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>

      {/* Calendar / Date Icon */}
      <button
        onClick={onOpenVenue}
        className="flex flex-col items-center justify-center p-2 text-[#dfb76c]/60 hover:text-[#dfb76c] transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {/* Notification Bell */}
      <button
        onClick={onOpenNotification}
        className="flex flex-col items-center justify-center p-2 text-[#dfb76c]/60 hover:text-[#dfb76c] transition-colors relative"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#dfb76c]" />
      </button>

      {/* User / Ticket Profile */}
      <button
        onClick={() => onTabChange("profile")}
        className={`flex flex-col items-center justify-center p-2 transition-colors ${
          activeTab === "profile" ? "text-[#ffe099]" : "text-[#dfb76c]/60 hover:text-[#dfb76c]"
        }`}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </button>
    </nav>
  );
}
