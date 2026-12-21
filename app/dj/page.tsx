"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { PublicPlaylistSong } from "@/lib/playlistStore";

type LimitOption = 10 | 20 | 30 | 0; // 0 = all

export default function DjTopSongsPage() {
  const [songs, setSongs] = useState<PublicPlaylistSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storage, setStorage] = useState<"supabase" | "local" | null>(null);
  const [limit, setLimit] = useState<LimitOption>(20);
  const [includeVotes, setIncludeVotes] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  const loadTopSongs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/playlist/top?limit=all", {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        songs?: PublicPlaylistSong[];
        storage?: "supabase" | "local";
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load top songs from database.");
      }
      setSongs(Array.isArray(data.songs) ? data.songs : []);
      setStorage(data.storage ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load top songs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTopSongs();
  }, [loadTopSongs]);

  const visibleSongs = limit > 0 ? songs.slice(0, limit) : songs;

  const formatPlainText = () => {
    const header = `NUIT ROUGE 2026 — TOP ${limit > 0 ? Math.min(limit, visibleSongs.length) : visibleSongs.length} DJ PLAYLIST\n`;
    const lines = visibleSongs.map((s, idx) => {
      const base = `${idx + 1}. ${s.title} — ${s.artist}`;
      if (!includeVotes) return base;
      return `${base} (Score: ${s.score >= 0 ? `+${s.score}` : s.score} | W:${s.wins} L:${s.losses})`;
    });
    return `${header}\n${lines.join("\n")}`;
  };

  const handleCopy = async () => {
    if (visibleSongs.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTxt = () => {
    if (visibleSongs.length === 0) return;
    downloadFile(
      formatPlainText(),
      "nuit-rouge-dj-top-songs.txt",
      "text/plain;charset=utf-8"
    );
  };

  const handleDownloadExcel = async () => {
    if (visibleSongs.length === 0 || exportingExcel) return;
    setExportingExcel(true);
    try {
      const writeXlsxFile = (await import("write-excel-file/browser")).default;
      const headerStyle = {
        fontWeight: "bold" as const,
        backgroundColor: "#4a0e1c",
        textColor: "#ffe2a0",
        alignVertical: "center" as const,
      };

      const rows = [
        [
          { value: "Rank", ...headerStyle, align: "center" as const },
          { value: "Song Title", ...headerStyle },
          { value: "Artist", ...headerStyle },
          { value: "Album", ...headerStyle },
          { value: "W (Wins)", ...headerStyle, align: "center" as const },
          { value: "L (Losses)", ...headerStyle, align: "center" as const },
          { value: "Score", ...headerStyle, align: "center" as const },
          { value: "Added By", ...headerStyle },
        ],
        ...visibleSongs.map((s, idx) => [
          { type: Number, value: idx + 1, align: "center" as const },
          { type: String, value: s.title },
          { type: String, value: s.artist },
          { type: String, value: s.album || "" },
          { type: Number, value: s.wins, align: "center" as const },
          { type: Number, value: s.losses, align: "center" as const },
          { type: Number, value: s.score, align: "center" as const },
          { type: String, value: s.addedBy || "Guest" },
        ]),
      ];

      await writeXlsxFile(rows, {
        sheet: "DJ Top Songs",
        stickyRowsCount: 1,
        columns: [
          { width: 8 },
          { width: 38 },
          { width: 28 },
          { width: 28 },
          { width: 12 },
          { width: 12 },
          { width: 10 },
          { width: 20 },
        ],
      }).toFile("nuit-rouge-dj-top-songs.xlsx");
    } finally {
      setExportingExcel(false);
    }
  };

  const handleDownloadCsv = () => {
    if (visibleSongs.length === 0) return;
    const esc = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = [
      ["Rank", "Title", "Artist", "Album", "Wins (W)", "Losses (L)", "Score", "Added By"].join(","),
      ...visibleSongs.map((s, idx) =>
        [
          idx + 1,
          esc(s.title),
          esc(s.artist),
          esc(s.album || ""),
          s.wins,
          s.losses,
          s.score,
          esc(s.addedBy || "Guest"),
        ].join(",")
      ),
    ];
    downloadFile(
      rows.join("\n"),
      "nuit-rouge-dj-top-songs.csv",
      "text/csv;charset=utf-8"
    );
  };

  return (
    <div className="h-screen w-full overflow-y-auto bg-[#0c0106] text-[#f5ead6] select-text">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#ffe2a0] hover:border-[#e2b865] text-xs font-cinzel tracking-wider uppercase transition-colors"
          >
            ← Back to Stage
          </Link>

          <div className="flex items-center gap-2">
            {storage && (
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-cinzel font-bold tracking-wider uppercase border ${
                  storage === "supabase"
                    ? "border-emerald-400/50 bg-emerald-950/60 text-emerald-200"
                    : "border-amber-400/50 bg-amber-950/60 text-amber-200"
                }`}
              >
                {storage === "supabase" ? "● Supabase DB" : "● Local Fallback"}
              </span>
            )}
            <button
              type="button"
              onClick={loadTopSongs}
              disabled={loading}
              className="px-3.5 py-1.5 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#e2b865] hover:text-white hover:border-[#e2b865] text-xs font-cinzel tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="rounded-2xl border border-[#e2b865]/40 bg-gradient-to-b from-[#2b0610] to-[#120206] p-6 text-center shadow-[0_0_50px_rgba(226,184,101,0.18)]">
          <p className="text-[11px] font-cinzel tracking-[0.25em] text-[#e2b865] uppercase mb-1">
            Nuit Rouge 2026 • DJ Handoff
          </p>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-black gold-text-gradient uppercase tracking-wider">
            DJ Top Songs List
          </h1>
          <p className="text-xs sm:text-sm text-[#cdb9a0]/85 font-sans-clean mt-1">
            Ranked live from the database by net score (W − L). Songs with 15+ L votes are automatically excluded.
          </p>

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {([10, 20, 30, 0] as LimitOption[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setLimit(opt)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-cinzel font-bold tracking-wider uppercase border cursor-pointer transition-colors ${
                  limit === opt
                    ? "bg-[#e2b865] text-[#140307] border-[#e2b865]"
                    : "bg-black/45 text-[#e7cf9e]/85 border-[#e2b865]/30 hover:border-[#e2b865]"
                }`}
              >
                {opt === 0 ? `All (${songs.length})` : `Top ${opt}`}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              disabled={visibleSongs.length === 0}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#f2cf7e] to-[#c9983c] text-[#140307] font-cinzel font-black text-xs tracking-wider uppercase shadow-[0_0_18px_rgba(226,184,101,0.4)] hover:scale-[1.02] transition-transform cursor-pointer disabled:opacity-50"
            >
              {copied ? "✓ Copied for DJ!" : "Copy List for DJ"}
            </button>
            <button
              type="button"
              onClick={handleDownloadExcel}
              disabled={visibleSongs.length === 0 || exportingExcel}
              className="px-4 py-2 rounded-full border border-emerald-400/60 bg-emerald-950/60 text-emerald-100 hover:bg-emerald-900/60 font-cinzel font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50"
            >
              {exportingExcel ? "Generating .XLSX..." : "Download Excel (.xlsx)"}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={visibleSongs.length === 0}
              className="px-4 py-2 rounded-full border border-[#e2b865]/50 bg-black/50 text-[#ffe2a0] hover:bg-[#e2b865]/15 font-cinzel font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50"
            >
              Download .TXT
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={visibleSongs.length === 0}
              className="px-4 py-2 rounded-full border border-[#e2b865]/50 bg-black/50 text-[#ffe2a0] hover:bg-[#e2b865]/15 font-cinzel font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50"
            >
              Download .CSV
            </button>
          </div>

          <label className="mt-3 inline-flex items-center gap-2 text-xs text-[#cdb9a0] font-sans-clean cursor-pointer">
            <input
              type="checkbox"
              checked={includeVotes}
              onChange={(e) => setIncludeVotes(e.target.checked)}
              className="accent-[#e2b865] cursor-pointer"
            />
            <span>Include W / L vote counts when copying or downloading TXT</span>
          </label>
        </div>

        {/* List */}
        {error ? (
          <div className="rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100 text-center">
            {error}
          </div>
        ) : loading && songs.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#e7cf9e]/75">
            Loading top songs from database...
          </div>
        ) : visibleSongs.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#cdb9a0]/75">
            No songs in the playlist database yet.
          </div>
        ) : (
          <div className="space-y-2 pb-10">
            {visibleSongs.map((song, idx) => (
              <div
                key={song.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#18040a]/90 border border-[#e2b865]/25"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-cinzel font-black shrink-0 flex items-center justify-center ${
                      idx === 0
                        ? "bg-[#e2b865] text-[#140307]"
                        : idx === 1
                          ? "bg-neutral-300 text-[#140307]"
                          : idx === 2
                            ? "bg-amber-700 text-[#fff3d6]"
                            : "bg-black/60 border border-[#e2b865]/30 text-[#e2b865]"
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-sans-clean font-semibold text-[#fff3d6] truncate">
                      {song.title}
                    </p>
                    <p className="text-xs font-sans-clean text-[#cdb9a0] truncate">
                      {song.artist}
                      {song.album ? ` • ${song.album}` : ""}
                      {song.addedBy ? ` • Added by ${song.addedBy}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs font-sans-clean">
                  <span className="px-2 py-1 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 font-semibold">
                    W {song.wins}
                  </span>
                  <span className="px-2 py-1 rounded bg-rose-500/15 border border-rose-400/40 text-rose-200 font-semibold">
                    L {song.losses}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[#e2b865]/15 border border-[#e2b865]/40 text-[#ffe2a0] font-bold">
                    {song.score >= 0 ? `+${song.score}` : song.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
