"use client";

import React from "react";

interface VenueMapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VenueMapModal({ isOpen, onClose }: VenueMapModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-gradient-to-b from-[#24060c] via-[#140306] to-[#0d0103] border-2 border-[#dfb76c] shadow-[0_0_60px_rgba(223,183,108,0.4)] p-6 sm:p-8 overflow-hidden">
        {/* Corner Decos */}
        <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#dfb76c]" />
        <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#dfb76c]" />
        <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#dfb76c]" />
        <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#dfb76c]" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#dfb76c]/40 bg-black/60 text-[#dfb76c] hover:text-white hover:border-[#dfb76c] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        <div className="text-center mb-6">
          <div className="inline-block px-3 py-1 rounded-full border border-[#dfb76c]/40 bg-[#3b050b] text-[#dfb76c] text-[10px] sm:text-xs font-cinzel tracking-[0.2em] uppercase mb-2">
            ✦ GRAND THEATER VENUE BLUEPRINT ✦
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold gold-text-gradient uppercase tracking-widest">
            Venue Floor Plan
          </h3>
          <p className="text-xs text-[#dfb76c]/80 font-playfair italic">
            Grand Theater • Ballroom & Balcony Levels
          </p>
        </div>

        {/* Floor Plan Diagram */}
        <div className="relative rounded-xl border border-[#dfb76c]/40 bg-[#120709] p-4 sm:p-6 mb-6">
          {/* Main Stage */}
          <div className="w-full py-4 rounded-t-xl bg-gradient-to-b from-[#3a0309] to-[#250106] border border-[#dfb76c]/60 text-center mb-4">
            <span className="text-xs sm:text-sm font-cinzel font-bold tracking-[0.2em] text-[#ffeaad]">
              ★ MAIN PROSCENIUM STAGE & COUNTDOWN BILLBOARD ★
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center my-3">
            {/* Left Wing: Awards / Statuette */}
            <div className="p-3 rounded-lg border border-[#dfb76c]/30 bg-black/40">
              <span className="text-[10px] sm:text-xs font-cinzel font-bold text-[#dfb76c] block">
                VOTING / STATUE
              </span>
              <span className="text-[9px] text-[#ffdf99]/60 font-sans-clean">
                Floor Spotlight Left
              </span>
            </div>

            {/* Center Runway: Red Carpet & Walk of Fame */}
            <div className="p-3 rounded-lg border-2 border-[#800d1d] bg-[#4f0611]/60 flex flex-col items-center justify-center">
              <span className="text-[10px] sm:text-xs font-cinzel font-bold text-[#ffe099] block">
                RED CARPET RUNWAY
              </span>
              <span className="text-[9px] text-[#ffcf70] font-sans-clean">
                Walk of Fame Stars
              </span>
            </div>

            {/* Right Wing: Champagne Cart & Bar */}
            <div className="p-3 rounded-lg border border-[#dfb76c]/30 bg-black/40">
              <span className="text-[10px] sm:text-xs font-cinzel font-bold text-[#dfb76c] block">
                CHAMPAGNE TOWER
              </span>
              <span className="text-[9px] text-[#ffdf99]/60 font-sans-clean">
                Gourmet Bar Station
              </span>
            </div>
          </div>

          {/* Lower Level: VIP Tables & Entrance */}
          <div className="grid grid-cols-2 gap-3 text-center mt-3">
            <div className="p-2.5 rounded-lg border border-[#dfb76c]/30 bg-black/40">
              <span className="text-[10px] sm:text-xs font-cinzel font-bold text-[#dfb76c] block">
                VIP SEATING & TABLES
              </span>
              <span className="text-[9px] text-[#dfb76c]/60 font-sans-clean">
                Pass holders exclusive zone
              </span>
            </div>
            <div className="p-2.5 rounded-lg border border-[#dfb76c]/30 bg-black/40">
              <span className="text-[10px] sm:text-xs font-cinzel font-bold text-[#dfb76c] block">
                DJ BOOTH & SOUND SYSTEM
              </span>
              <span className="text-[9px] text-[#dfb76c]/60 font-sans-clean">
                Gramophone & Live DJ Deck
              </span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full border border-[#dfb76c] bg-gradient-to-r from-[#dfb76c] to-[#98722b] text-[#1b0306] font-cinzel font-bold text-xs tracking-widest hover:scale-105 transition-transform cursor-pointer"
          >
            RETURN TO STAGE
          </button>
        </div>
      </div>
    </div>
  );
}
