"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  AGENDA_ITEMS,
  PARTY_VENUE,
  SEATING_TABLES,
  SeatingTable,
} from "@/lib/partyAgenda";

interface PartyAgendaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PartyAgendaModal({
  isOpen,
  onClose,
}: PartyAgendaModalProps) {
  const [activeTab, setActiveTab] = useState<"agenda" | "seating">("agenda");
  const [selectedTableId, setSelectedTableId] = useState<string>("table-1");
  const [guestSearch, setGuestSearch] = useState("");
  const tableDetailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedTable: SeatingTable =
    SEATING_TABLES.find((t) => t.id === selectedTableId) ?? SEATING_TABLES[0];

  const normalizedSearch = guestSearch.trim().toLowerCase();
  const matchingTableIds = normalizedSearch
    ? new Set(
      SEATING_TABLES.filter(
        (t) =>
          t.label.toLowerCase().includes(normalizedSearch) ||
          t.guests.some((g) => g.toLowerCase().includes(normalizedSearch))
      ).map((t) => t.id)
    )
    : null;

  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
    setTimeout(() => {
      tableDetailRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 40);
  };

  const handleSearchChange = (value: string) => {
    setGuestSearch(value);
    const q = value.trim().toLowerCase();
    if (!q) return;
    const firstMatch = SEATING_TABLES.find(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.guests.some((g) => g.toLowerCase().includes(q))
    );
    if (firstMatch) {
      setSelectedTableId(firstMatch.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div
        style={{ background: "rgb(16, 8, 8)" }}
        className="relative z-10 w-full max-w-3xl h-[88vh] max-h-[88vh] flex flex-col rounded-2xl border-2 border-[#e2b865] shadow-[0_0_70px_rgba(226,184,101,0.35)] overflow-hidden"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Party Agenda modal"
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header */}
        <div className="px-6 pt-5 pb-4 text-center border-b border-[#e2b865]/20 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#ffe2a0] text-[10px] font-cinzel tracking-[0.2em] uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            <span>
              {PARTY_VENUE.name} • {PARTY_VENUE.date}
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient uppercase">
            Party Agenda
          </h3>
          <p className="text-xs font-playfair italic text-[#e7cf9e]/85 mt-0.5">
            Evening Schedule &amp; Table Seating Plan
          </p>

          {/* Tabs */}
          <div
            role="tablist"
            className="mt-3.5 mx-auto w-full max-w-xs grid grid-cols-2 gap-1 p-0.5 rounded-full border border-[#e2b865]/40 bg-black/60"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "agenda"}
              onClick={() => setActiveTab("agenda")}
              className={`min-h-[36px] px-3 rounded-full text-[11px] font-cinzel font-bold tracking-[0.14em] uppercase cursor-pointer transition-all ${activeTab === "agenda"
                ? "bg-gradient-to-b from-[#f9e2a0] to-[#c9983c] text-[#2a0a0f] shadow-[0_0_12px_rgba(226,184,101,0.45)]"
                : "text-[#e7cf9e] hover:text-white"
                }`}
            >
              ✦ Agenda
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "seating"}
              onClick={() => setActiveTab("seating")}
              className={`min-h-[36px] px-3 rounded-full text-[11px] font-cinzel font-bold tracking-[0.14em] uppercase cursor-pointer transition-all ${activeTab === "seating"
                ? "bg-gradient-to-b from-[#f9e2a0] to-[#c9983c] text-[#2a0a0f] shadow-[0_0_12px_rgba(226,184,101,0.45)]"
                : "text-[#e7cf9e] hover:text-white"
                }`}
            >
              ✦ Seating Plan
            </button>
          </div>
        </div>

        {/* TAB 1: AGENDA SCHEDULE */}
        {activeTab === "agenda" && (
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-5 sm:px-7 py-5 space-y-4">
            <div className="relative pl-5 sm:pl-6 space-y-3 border-l border-[#e2b865]/30">
              {AGENDA_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="relative rounded-xl border border-[#e2b865]/25 bg-black/45 p-3.5 sm:p-4 hover:border-[#e2b865]/55 transition-colors text-left"
                >
                  {/* Gold timeline dot */}
                  <span className="absolute -left-[25px] sm:-left-[29px] top-5 w-2.5 h-2.5 rounded-full bg-[#e2b865] shadow-[0_0_10px_rgba(226,184,101,0.8)] border border-[#140307]" />

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                    <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full bg-[#e2b865]/15 border border-[#e2b865]/40 text-[11px] font-cinzel font-bold tracking-wider text-[#ffe2a0]">
                      {item.time}
                    </span>
                    <h4 className="text-sm sm:text-base font-cinzel font-bold text-[#fff3d6] tracking-wide sm:text-right">
                      {item.title}
                    </h4>
                  </div>

                  {/* {item.description && (
                    <p className="mt-1.5 text-xs font-sans-clean text-[#cdb9a0]/90 leading-relaxed">
                      {item.description}
                    </p>
                  )} */}
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setActiveTab("seating")}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#f2cf7e] to-[#c9983c] text-[#140307] font-cinzel font-black text-xs tracking-wider uppercase shadow-[0_0_16px_rgba(226,184,101,0.4)] hover:scale-[1.03] transition-transform cursor-pointer"
              >
                View Seating Plan &amp; Tables →
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE SEATING PLAN */}
        {activeTab === "seating" && (
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-4 space-y-4">
            {/* Search & Instruction Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs font-sans-clean text-[#e7cf9e]/90 text-left">
                Tap any table (<strong className="text-[#ffe2a0]">1 – 6</strong>) on the
                map to see the guests seated there.
              </p>

              <div className="relative sm:w-60">
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Find guest name or table..."
                  className="w-full px-3 py-1.5 pr-7 rounded-xl bg-black/60 border border-[#e2b865]/40 text-xs text-[#fff] placeholder-[#cdb9a0]/55 focus:outline-none focus:border-[#e2b865]"
                />
                {guestSearch && (
                  <button
                    type="button"
                    onClick={() => setGuestSearch("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#cdb9a0] hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Seating Plan Image with Clickable Table Overlays */}
            <div className="relative w-full rounded-xl overflow-hidden border border-[#e2b865]/45 bg-black shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/seating_plan.jpg"
                alt="Maison Rouge Seating Plan"
                draggable={false}
                className="w-full h-auto block select-none"
              />

              {SEATING_TABLES.map((table) => {
                const isSelected = selectedTable.id === table.id;
                const isSearchMatch = matchingTableIds?.has(table.id) ?? false;

                return (
                  <button
                    key={table.id}
                    type="button"
                    onClick={() => handleSelectTable(table.id)}
                    aria-label={`Select ${table.label} (${table.capacity} People)`}
                    title={`${table.label} • ${table.capacity} People`}
                    style={{
                      left: `${table.hotspot.left}%`,
                      top: `${table.hotspot.top}%`,
                      width: `${table.hotspot.width}%`,
                      height: `${table.hotspot.height}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute rounded-xl cursor-pointer transition-all duration-200 focus:outline-none ${isSelected
                      ? "ring-2 ring-[#ffe2a0] bg-[#e2b865]/25 shadow-[0_0_22px_rgba(255,226,160,0.65)]"
                      : isSearchMatch
                        ? "ring-2 ring-emerald-400 bg-emerald-400/20 shadow-[0_0_18px_rgba(52,211,153,0.5)]"
                        : "hover:ring-2 hover:ring-[#e2b865]/80 hover:bg-[#e2b865]/15"
                      }`}
                  >
                    <span
                      className={`sr-only`}
                    >
                      {table.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Table Selector Pills (handy on small mobile screens) */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
              {SEATING_TABLES.map((table) => {
                const isSelected = selectedTable.id === table.id;
                const isSearchMatch = matchingTableIds?.has(table.id) ?? false;

                return (
                  <button
                    key={`pill-${table.id}`}
                    type="button"
                    onClick={() => handleSelectTable(table.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-cinzel font-bold tracking-wider uppercase whitespace-nowrap shrink-0 border transition-all cursor-pointer ${isSelected
                      ? "bg-[#e2b865] text-[#140307] border-[#e2b865] shadow-[0_0_12px_rgba(226,184,101,0.45)]"
                      : isSearchMatch
                        ? "bg-emerald-950/70 text-emerald-200 border-emerald-400/60"
                        : "bg-black/45 text-[#e7cf9e]/85 border-[#e2b865]/25 hover:border-[#e2b865]/60"
                      }`}
                  >
                    Table {table.number} ({table.capacity})
                  </button>
                );
              })}
            </div>

            {/* Selected Table Guest List */}
            <div
              ref={tableDetailRef}
              className="rounded-xl border border-[#e2b865]/45 bg-gradient-to-b from-[#24060d]/90 to-[#110205]/95 p-4 text-left space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2b865]/20 pb-2.5">
                <div>
                  <span className="text-[10px] font-cinzel font-bold tracking-[0.2em] text-[#e2b865] uppercase block">
                    Selected Table
                  </span>
                  <h4 className="text-lg font-cinzel font-black text-[#ffe9b3] tracking-wide">
                    {selectedTable.label}
                  </h4>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#e2b865]/15 border border-[#e2b865]/40 text-xs font-cinzel font-bold text-[#ffe2a0]">
                  {selectedTable.guests.length} / {selectedTable.capacity} Seats
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedTable.guests.map((guest, index) => {
                  const isMatch =
                    Boolean(normalizedSearch) &&
                    guest.toLowerCase().includes(normalizedSearch);

                  return (
                    <div
                      key={`${selectedTable.id}-${index}`}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-sans-clean ${isMatch
                        ? "bg-emerald-950/60 border-emerald-400/60 text-emerald-100 font-semibold"
                        : "bg-black/45 border-[#e2b865]/20 text-[#f5ead6]"
                        }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-[#e2b865]/20 border border-[#e2b865]/40 text-[#ffe2a0] text-[10px] font-cinzel font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span className="truncate">{guest}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
