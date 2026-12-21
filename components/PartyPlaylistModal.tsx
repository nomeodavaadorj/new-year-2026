"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { PublicPlaylistSong } from "@/lib/playlistStore";

interface PartyPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestName?: string; // kept for compatibility with existing callers (unused now)
}

function getOrCreateVoterId(): string {
  if (typeof window === "undefined") return "server";
  const key = "nuit_rouge_voter_id";
  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return "";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function PartyPlaylistModal({
  isOpen,
  onClose,
}: PartyPlaylistModalProps) {
  const [sortBy, setSortBy] = useState<"top" | "recent">("top");

  const [voterId, setVoterId] = useState<string>("");

  const [songs, setSongs] = useState<PublicPlaylistSong[]>([]);
  const [loadingPlaylist, setLoadingPlaylist] = useState(false);

  // Audio preview playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  // Initialize voterId (only used to show the user's past W/L marks)
  useEffect(() => {
    setVoterId(getOrCreateVoterId());
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingKey(null);
  }, []);

  // Stop audio when modal closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      stopAudio();
    }
    return () => stopAudio();
  }, [isOpen, stopAudio]);

  const fetchPlaylist = useCallback(async (vId: string, sort: "top" | "recent" = "top") => {
    setLoadingPlaylist(true);
    try {
      const res = await fetch(
        `/api/playlist?voterId=${encodeURIComponent(vId)}&sort=${sort}`
      );
      if (res.ok) {
        const data = (await res.json()) as { songs?: PublicPlaylistSong[] };
        if (Array.isArray(data.songs)) {
          setSongs(data.songs);
        }
      }
    } catch {
      // Keep existing state if fetch fails
    } finally {
      setLoadingPlaylist(false);
    }
  }, []);

  // Refresh playlist from DB when opened or sort changes
  useEffect(() => {
    if (isOpen && voterId) {
      fetchPlaylist(voterId, sortBy);
    }
  }, [isOpen, voterId, sortBy, fetchPlaylist]);

  if (!isOpen) return null;

  const togglePreview = (key: string, previewUrl: string) => {
    if (!previewUrl) return;

    if (playingKey === key) {
      stopAudio();
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener("ended", () => setPlayingKey(null));
      audioRef.current.addEventListener("error", () => setPlayingKey(null));
    }

    audioRef.current.src = previewUrl;
    audioRef.current.play().catch(() => setPlayingKey(null));
    setPlayingKey(key);
  };

  const sortedSongs = [...songs].sort((a, b) => {
    if (sortBy === "top") {
      if (b.score !== a.score) return b.score - a.score;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.createdAt - a.createdAt;
    }
    return b.createdAt - a.createdAt;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />

      <div
        style={{
          background: "rgb(16, 8, 8)",
        }}
        className="relative z-10 w-full max-w-2xl h-[88vh] max-h-[88vh] flex flex-col rounded-2xl border-2 border-[#e2b865] shadow-[0_0_70px_rgba(226,184,101,0.35)] overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close Party Playlist modal"
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e2b865] hover:text-white hover:border-[#e2b865] flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header */}
        <div className="px-6 pt-5 pb-4 text-center border-b border-[#e2b865]/20 shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#e2b865]/40 bg-black/50 text-[#ffe2a0] text-[10px] font-cinzel tracking-[0.2em] uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400/80" />
            <span>Voting Closed</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient uppercase">
            Playlist Voting Expired
          </h3>
          <p className="text-s font-playfair italic text-[#e7cf9e]/85 mt-0.5">
            Санал хураалт дууслаа. Эцсийн playlist-ийг доороос харна уу 🎶
          </p>

          {/* Read-only label with song count */}
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#e2b865]/40 bg-black/60 text-[#e7cf9e] text-[11px] font-cinzel font-bold tracking-[0.15em] uppercase">
            <span>Final Playlist</span>
            <span className="min-w-[18px] px-1.5 py-0.5 rounded-full text-[10px] leading-none font-sans-clean font-bold bg-[#e2b865]/20 text-[#ffe2a0]">
              {songs.length}
            </span>
          </div>
        </div>

        {/* PLAYLIST (READ-ONLY) */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-4 space-y-3">
          {/* Sub-header & Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <span className="text-[12px] sm:text-[13px] font-sans-clean text-[#cdb9a0]/80">
              🔒 Санал хураалт болон дуу нэмэх хаагдсан байна
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSortBy("top")}
                className={`px-2.5 py-1 rounded-full text-[10px] font-cinzel font-bold tracking-wider uppercase border cursor-pointer transition-colors ${sortBy === "top"
                  ? "border-[#e2b865] bg-[#e2b865]/20 text-[#ffe2a0]"
                  : "border-[#e2b865]/20 text-[#cdb9a0]/70 hover:text-[#ffe2a0]"
                  }`}
              >
                ★ Top Songs
              </button>
              <button
                type="button"
                onClick={() => setSortBy("recent")}
                className={`px-2.5 py-1 rounded-full text-[10px] font-cinzel font-bold tracking-wider uppercase border cursor-pointer transition-colors ${sortBy === "recent"
                  ? "border-[#e2b865] bg-[#e2b865]/20 text-[#ffe2a0]"
                  : "border-[#e2b865]/20 text-[#cdb9a0]/70 hover:text-[#ffe2a0]"
                  }`}
              >
                Newest
              </button>
            </div>
          </div>

          {loadingPlaylist && songs.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#e7cf9e]/70 font-sans-clean">
              Loading party playlist...
            </div>
          ) : sortedSongs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#e7cf9e]/80 font-sans-clean">
                Playlist хоосон байна.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedSongs.map((song, idx) => {
                const isPlaying = playingKey === song.id;
                const canPreview = Boolean(song.previewUrl);

                return (
                  <div
                    key={song.id}
                    onClick={() => {
                      if (canPreview) togglePreview(song.id, song.previewUrl);
                    }}
                    title={
                      canPreview
                        ? isPlaying
                          ? "Tap to pause 30s preview"
                          : "Tap to play 30s preview"
                        : undefined
                    }
                    className={`group flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl border transition-colors ${isPlaying
                      ? "bg-[#2a0812]/80 border-[#e2b865]/75"
                      : "bg-black/45 border-[#e2b865]/25 hover:border-[#e2b865]/55"
                      } ${canPreview ? "cursor-pointer" : "cursor-default"}`}
                  >
                    {/* Left: Rank + Artwork/Preview + Song Info */}
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <span
                        className={`w-6 h-6 rounded-full text-center text-[11px] font-cinzel font-black shrink-0 flex items-center justify-center ${sortBy === "top" && idx === 0
                          ? "bg-[#e2b865] text-[#140307] shadow-[0_0_10px_rgba(226,184,101,0.6)]"
                          : sortBy === "top" && idx === 1
                            ? "bg-neutral-300/90 text-[#140307]"
                            : sortBy === "top" && idx === 2
                              ? "bg-amber-700/90 text-[#fff3d6]"
                              : "text-[#e2b865]/70"
                          }`}
                      >
                        {idx + 1}
                      </span>

                      {/* Album Cover + Play Indicator */}
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#e2b865]/35 bg-[#1b050b] flex items-center justify-center">
                        {song.artworkUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={song.artworkUrl}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg text-[#e2b865]/80">♫</span>
                        )}

                        {canPreview && (
                          <span
                            className={`absolute inset-0 flex items-center justify-center bg-black/45 transition-opacity ${isPlaying
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-100"
                              }`}
                          >
                            <span className="w-6 h-6 rounded-full bg-[#e2b865] text-[#140307] flex items-center justify-center text-[10px] font-bold shadow">
                              {isPlaying ? "❚❚" : "▶"}
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Song Details */}
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs sm:text-sm font-sans-clean font-semibold text-[#fff3d6] truncate">
                            {song.title}
                          </p>
                          {isPlaying && (
                            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] font-sans-clean text-[#cdb9a0] truncate">
                          {song.artist}
                          {song.durationMs ? ` • ${formatDuration(song.durationMs)}` : ""}
                        </p>
                        <p className="text-[10px] font-sans-clean text-[#e2b865]/75 truncate mt-0.5">
                          Added by {song.addedBy}
                        </p>
                      </div>
                    </div>

                    {/* Right Side: W / L counts (read-only) */}
                    <div
                      className="flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div
                        aria-label={`${song.wins} Win votes for ${song.title}`}
                        className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-cinzel font-black tracking-wider flex items-center gap-1.5 cursor-default select-none ${song.myVote === "W"
                          ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                          : "bg-black/55 border-[#e2b865]/30 text-[#e7cf9e]/85"
                          }`}
                      >
                        <span>W</span>
                        <span className="text-[11px] font-sans-clean font-bold opacity-90">
                          {song.wins}
                        </span>
                      </div>

                      <div
                        aria-label={`${song.losses} Lose votes for ${song.title}`}
                        className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-cinzel font-black tracking-wider flex items-center gap-1.5 cursor-default select-none ${song.myVote === "L"
                          ? "bg-rose-500/25 border-rose-400 text-rose-200"
                          : "bg-black/55 border-[#e2b865]/30 text-[#e7cf9e]/85"
                          }`}
                      >
                        <span>L</span>
                        <span className="text-[11px] font-sans-clean font-bold opacity-90">
                          {song.losses}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
