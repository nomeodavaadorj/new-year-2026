"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { PublicPlaylistSong, VoteChoice } from "@/lib/playlistStore";
import type { MusicSearchTrack } from "@/app/api/music/search/route";

interface PartyPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestName?: string;
}

const MOOD_CHIPS = [
  { id: "suggested", label: "✦ Suggested" },
  { id: "mongolian", label: "Mongolian Pop" },
  { id: "party", label: "Party Hits" },
  { id: "pop", label: "Pop & Dance" },
  { id: "millennial", label: "2000s Hits" },
  { id: "hiphop", label: "Hip-Hop & R&B" },
];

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
  guestName,
}: PartyPlaylistModalProps) {
  const [activeTab, setActiveTab] = useState<"queue" | "add">("queue");
  const [sortBy, setSortBy] = useState<"top" | "recent">("top");

  const [voterId, setVoterId] = useState<string>("");
  const [employeeName, setEmployeeName] = useState<string>("");

  const [songs, setSongs] = useState<PublicPlaylistSong[]>([]);
  const [loadingPlaylist, setLoadingPlaylist] = useState(false);

  // Instagram Music-style search state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMood, setActiveMood] = useState("suggested");
  const [searchResults, setSearchResults] = useState<MusicSearchTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const [hasMoreResults, setHasMoreResults] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Manual add form (shown when search has no results)
  const [manualOpen, setManualOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualArtist, setManualArtist] = useState("");
  const [manualAlbum, setManualAlbum] = useState("");

  // Audio preview playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Initialize voterId & stored name
  useEffect(() => {
    const id = getOrCreateVoterId();
    setVoterId(id);
    let savedName: string | null = null;
    try {
      savedName = window.localStorage.getItem("nuit_rouge_dj_name");
    } catch {
      savedName = null;
    }
    if (savedName) {
      setEmployeeName(savedName);
    } else if (guestName && guestName !== "Our guest of honour") {
      setEmployeeName(guestName);
    }
  }, [guestName]);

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

  const fetchPlaylist = useCallback(async (vId: string) => {
    setLoadingPlaylist(true);
    try {
      const res = await fetch(`/api/playlist?voterId=${encodeURIComponent(vId)}`);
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

  // Refresh playlist when opened
  useEffect(() => {
    if (isOpen && voterId) {
      fetchPlaylist(voterId);
    }
  }, [isOpen, voterId, fetchPlaylist]);

  // Search / Suggested songs fetcher (debounced when typing)
  useEffect(() => {
    if (!isOpen || activeTab !== "add") return;

    const delay = searchQuery.trim() ? 350 : 0;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchPage(1);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) {
          params.set("q", searchQuery.trim());
        } else {
          params.set("mood", activeMood);
        }
        params.set("page", "1");
        const res = await fetch(`/api/music/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            tracks?: MusicSearchTrack[];
            hasMore?: boolean;
          };
          if (Array.isArray(data.tracks)) {
            setSearchResults(data.tracks);
            setHasMoreResults(Boolean(data.hasMore));
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Ignore transient error
        }
      } finally {
        setSearching(false);
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, activeTab, searchQuery, activeMood]);

  // Close the manual form whenever the search or mood changes
  useEffect(() => {
    setManualOpen(false);
  }, [searchQuery, activeMood]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMoreResults) return;
    const nextPage = searchPage + 1;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      } else {
        params.set("mood", activeMood);
      }
      params.set("page", String(nextPage));
      const res = await fetch(`/api/music/search?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          tracks?: MusicSearchTrack[];
          hasMore?: boolean;
        };
        if (Array.isArray(data.tracks)) {
          setSearchResults((prev) => {
            const seen = new Set(prev.map((t) => t.externalId));
            const additions = data.tracks!.filter((t) => !seen.has(t.externalId));
            return [...prev, ...additions];
          });
          setSearchPage(nextPage);
          setHasMoreResults(Boolean(data.hasMore));
        }
      }
    } catch {
      // Ignore transient error
    } finally {
      setLoadingMore(false);
    }
  };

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

  const handleVote = async (songId: string, choice: VoteChoice) => {
    if (!voterId) return;

    // Optimistic UI update
    setSongs((prev) =>
      prev.map((s) => {
        if (s.id !== songId) return s;
        let wins = s.wins;
        let losses = s.losses;
        if (s.myVote === "W") wins -= 1;
        if (s.myVote === "L") losses -= 1;

        let nextVote: VoteChoice | null = choice;
        if (s.myVote === choice) {
          nextVote = null;
        } else if (choice === "W") {
          wins += 1;
        } else {
          losses += 1;
        }
        return {
          ...s,
          wins,
          losses,
          score: wins - losses,
          myVote: nextVote,
        };
      })
    );

    try {
      const res = await fetch("/api/playlist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songId, voterId, vote: choice }),
      });
      if (res.ok) {
        const data = (await res.json()) as { songs?: PublicPlaylistSong[] };
        if (Array.isArray(data.songs)) setSongs(data.songs);
      }
    } catch {
      // Keep optimistic state
    }
  };

  const handleAddTrack = async (track: MusicSearchTrack): Promise<boolean> => {
    if (addingId) return false;
    setAddingId(track.externalId);

    const trimmedName = employeeName.trim();

    try {
      if (trimmedName) {
        try {
          window.localStorage.setItem("nuit_rouge_dj_name", trimmedName);
        } catch {
          // Storage unavailable, ignore
        }
      }

      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          externalId: track.externalId,
          title: track.title,
          artist: track.artist,
          album: track.album ?? "",
          artworkUrl: track.artworkUrl ?? "",
          previewUrl: track.previewUrl ?? "",
          durationMs: track.durationMs ?? 0,
          addedBy: trimmedName || "Guest",
          voterId,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        songs?: PublicPlaylistSong[];
        duplicate?: boolean;
        error?: string;
      };

      if (!res.ok) {
        console.error("Add song failed:", res.status, data);
        showToast(data.error || `Could not add song (error ${res.status})`, "error");
        return false;
      }

      if (Array.isArray(data.songs)) setSongs(data.songs);
      showToast(
        data.duplicate
          ? `"${track.title}" is already in the playlist!`
          : `Added "${track.title}" to the Party Playlist!`,
        "success"
      );
      return true;
    } catch (err) {
      console.error("Add song error:", err);
      showToast("Network error. Please try again.", "error");
      return false;
    } finally {
      setAddingId(null);
    }
  };

  const resetManual = () => {
    setManualOpen(false);
    setManualTitle("");
    setManualArtist("");
    setManualAlbum("");
  };

  const handleManualSubmit = async () => {
    const title = manualTitle.trim();
    const artist = manualArtist.trim();
    if (!title || !artist) return;

    const ok = await handleAddTrack({
      externalId: `manual-${Date.now()}`,
      title,
      artist,
      album: manualAlbum.trim(),
      artworkUrl: "",
      previewUrl: "",
      durationMs: 0,
      source: "manual",
    });

    if (ok) resetManual();
  };

  const isTrackInPlaylist = (track: MusicSearchTrack) => {
    return songs.some(
      (s) =>
        s.externalId === track.externalId ||
        (s.title.toLowerCase() === track.title.toLowerCase() &&
          s.artist.toLowerCase() === track.artist.toLowerCase())
    );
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
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            <span>New Year Party DJ Setlist</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-wider gold-text-gradient uppercase">
            Party Playlist
          </h3>
          <p className="text-s font-playfair italic text-[#e7cf9e]/85 mt-0.5">
            Шинэ жилийн үдэш DJ энийг л тогловол хага савна гэсэн дуунуудаа бүүстлээд өгөөрэй😉.
          </p>

          {/* Main Tabs */}
          <div
            role="tablist"
            className="mt-3 mx-auto w-full max-w-xs grid grid-cols-2 gap-1 p-0.5 rounded-full border border-[#e2b865]/40 bg-black/60"
          >
            {/* Playlist */}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "queue"}
              onClick={() => setActiveTab("queue")}
              className={`min-h-[36px] px-3 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-cinzel font-bold tracking-[0.15em] uppercase cursor-pointer transition-all duration-200 active:scale-95 ${activeTab === "queue"
                ? "bg-gradient-to-b from-[#f9e2a0] to-[#c9983c] text-[#2a0a0f] shadow-[0_0_12px_rgba(226,184,101,0.45)]"
                : "text-[#e7cf9e] hover:text-white"
                }`}
            >
              <span>Playlist</span>
              <span
                className={`min-w-[18px] px-1.5 py-0.5 rounded-full text-[10px] leading-none font-sans-clean font-bold ${activeTab === "queue"
                  ? "bg-[#2a0a0f]/20 text-[#2a0a0f]"
                  : "bg-[#e2b865]/20 text-[#ffe2a0]"
                  }`}
              >
                {songs.length}
              </span>
            </button>

            {/* Add Song */}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "add"}
              onClick={() => setActiveTab("add")}
              className={`min-h-[36px] px-3 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-cinzel font-bold tracking-[0.15em] uppercase cursor-pointer transition-all duration-200 active:scale-95 ${activeTab === "add"
                ? "bg-gradient-to-b from-[#f9e2a0] to-[#c9983c] text-[#2a0a0f] shadow-[0_0_12px_rgba(226,184,101,0.45)]"
                : "bg-gradient-to-r from-[#ff4d6d] to-[#c9184a] text-white shadow-[0_0_16px_rgba(255,77,109,0.55)] hover:brightness-110"
                }`}
            >
              <span className="text-sm leading-none font-sans-clean font-black">+</span>
              <span>Add Song</span>
            </button>
          </div>
        </div>

        {/* Toast Banner */}
        {toast && (
          <div
            role="status"
            className={`mx-5 mt-3 px-4 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 shrink-0 ${toast.type === "error"
              ? "bg-rose-950/80 border-rose-400/50 text-rose-100"
              : "bg-emerald-950/80 border-emerald-400/50 text-emerald-100"
              }`}
          >
            <span>
              {toast.type === "error" ? "⚠" : "✓"} {toast.message}
            </span>
            {toast.type === "success" && (
              <button
                type="button"
                onClick={() => setActiveTab("queue")}
                className="font-cinzel font-bold text-[10px] tracking-wider uppercase text-[#ffe2a0] underline cursor-pointer shrink-0"
              >
                View Queue
              </button>
            )}
          </div>
        )}

        {/* TAB 1: PLAYLIST & W/L VOTING */}
        {activeTab === "queue" && (
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-4 space-y-3">
            {/* Sub-header & Sort Controls */}
            <div className="flex items-center justify-between gap-2 pb-1">
              <span className="text-[13px] font-sans-clean text-[#cdb9a0]/80">
                Vote <strong className="text-emerald-300">W</strong> to hype or{" "}
                <strong className="text-rose-300">L</strong> to nahhh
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
                  Top W&apos;s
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
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-[#e7cf9e]/80 font-sans-clean">
                  Одоохондоо хоосон байна. Хамгийн түрүүнд дуу нэмээч гоёшт🤭.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("add")}
                  className="px-5 py-2 rounded-full bg-gradient-to-r from-[#e2b865] to-[#a8802f] text-[#140307] font-cinzel font-bold text-xs tracking-wider uppercase cursor-pointer"
                >
                  + Search &amp; Add Song
                </button>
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
                        <span className="w-5 text-center text-[11px] font-cinzel font-bold text-[#e2b865]/70 shrink-0">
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

                      {/* Right Side: W (Win) / L (Lose) Voting Buttons */}
                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVote(song.id, "W");
                          }}
                          aria-label={`Vote Win for ${song.title}`}
                          className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-cinzel font-black tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${song.myVote === "W"
                            ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.35)] scale-[1.03]"
                            : "bg-black/55 border-[#e2b865]/30 text-[#e7cf9e]/85 hover:border-emerald-400/60 hover:text-emerald-200"
                            }`}
                        >
                          <span>W</span>
                          <span className="text-[11px] font-sans-clean font-bold opacity-90">
                            {song.wins}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVote(song.id, "L");
                          }}
                          aria-label={`Vote Lose for ${song.title}`}
                          className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-cinzel font-black tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${song.myVote === "L"
                            ? "bg-rose-500/25 border-rose-400 text-rose-200 shadow-[0_0_12px_rgba(251,113,133,0.35)] scale-[1.03]"
                            : "bg-black/55 border-[#e2b865]/30 text-[#e7cf9e]/85 hover:border-rose-400/60 hover:text-rose-200"
                            }`}
                        >
                          <span>L</span>
                          <span className="text-[11px] font-sans-clean font-bold opacity-90">
                            {song.losses}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SEARCH & ADD */}
        {activeTab === "add" && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Search & Name Bar */}
            <div className="px-4 sm:px-6 pt-4 pb-3 space-y-2.5 border-b border-[#e2b865]/15 shrink-0">
              <div className="flex flex-col sm:flex-row gap-2">
                {/* Search Input */}
                <div className="relative flex-1">
                  <svg
                    className="w-4 h-4 text-[#e2b865]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search music or artist..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-black/60 border border-[#e2b865]/40 font-sans normal-case tracking-normal text-xs sm:text-sm text-[#fff] placeholder-[#cdb9a0]/55 focus:outline-none focus:border-[#e2b865]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 font-sans normal-case text-xs text-[#cdb9a0] hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Your name (optional)"
                  maxLength={36}
                  className="sm:w-44 px-3 py-2 rounded-xl bg-black/60 border border-[#e2b865]/30 font-sans normal-case tracking-normal text-xs text-[#ffe2a0] placeholder-[#cdb9a0]/50 focus:outline-none focus:border-[#e2b865]"
                />
              </div>

              {!searchQuery.trim() && (
                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
                  {MOOD_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setActiveMood(chip.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-sans-clean font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${activeMood === chip.id
                        ? "bg-[#e2b865] text-[#140307] border-[#e2b865]"
                        : "bg-black/45 text-[#e7cf9e]/85 border-[#e2b865]/25 hover:border-[#e2b865]/60"
                        }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-3 space-y-2">
              {searching ? (
                <div className="py-10 text-center text-xs text-[#e7cf9e]/75 font-sans-clean">
                  Searching tracks...
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-10 px-2 text-center font-sans-clean">
                  <p className="text-xs text-[#cdb9a0]/75">
                    No tracks found. Try another song title or artist name.
                  </p>

                  {!manualOpen ? (
                    <button
                      type="button"
                      onClick={() => {
                        setManualTitle(searchQuery.trim()); // prefill with what they searched
                        setManualOpen(true);
                      }}
                      className="mt-4 px-5 py-2 rounded-full border border-[#e2b865]/50 bg-black/55 text-[#ffe2a0] hover:bg-[#e2b865]/15 font-cinzel font-bold text-[11px] tracking-wider uppercase transition-colors cursor-pointer"
                    >
                      + Add manually
                    </button>
                  ) : (
                    <div className="mt-4 mx-auto max-w-sm space-y-2.5 text-left p-3.5 rounded-xl border border-[#e2b865]/30 bg-black/40">
                      <input
                        type="text"
                        value={manualTitle}
                        onChange={(e) => setManualTitle(e.target.value)}
                        placeholder="Song title *"
                        maxLength={120}
                        className="w-full px-3 py-2 rounded-lg bg-[#1b050b] border border-[#e2b865]/30 text-xs text-[#fff3d6] placeholder:text-[#cdb9a0]/50 focus:outline-none focus:border-[#e2b865]/70"
                      />
                      <input
                        type="text"
                        value={manualArtist}
                        onChange={(e) => setManualArtist(e.target.value)}
                        placeholder="Artist name *"
                        maxLength={120}
                        className="w-full px-3 py-2 rounded-lg bg-[#1b050b] border border-[#e2b865]/30 text-xs text-[#fff3d6] placeholder:text-[#cdb9a0]/50 focus:outline-none focus:border-[#e2b865]/70"
                      />
                      <input
                        type="text"
                        value={manualAlbum}
                        onChange={(e) => setManualAlbum(e.target.value)}
                        placeholder="Album (optional)"
                        maxLength={120}
                        className="w-full px-3 py-2 rounded-lg bg-[#1b050b] border border-[#e2b865]/30 text-xs text-[#fff3d6] placeholder:text-[#cdb9a0]/50 focus:outline-none focus:border-[#e2b865]/70"
                      />

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={resetManual}
                          className="px-3.5 py-1.5 rounded-full text-[10px] font-cinzel font-bold tracking-wider uppercase text-[#cdb9a0] hover:text-[#fff3d6] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleManualSubmit}
                          disabled={
                            !manualTitle.trim() ||
                            !manualArtist.trim() ||
                            addingId === "manual"
                          }
                          className="px-3.5 py-1.5 rounded-full font-cinzel font-bold text-[10px] tracking-wider uppercase bg-gradient-to-r from-[#f2cf7e] to-[#c9983c] text-[#140307] hover:scale-105 transition-all cursor-pointer disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
                        >
                          {addingId === "manual" ? "Adding..." : "Add song"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                searchResults.map((track) => {
                  const isPlaying = playingKey === track.externalId;
                  const alreadyAdded = isTrackInPlaylist(track);
                  const canPreview = Boolean(track.previewUrl);

                  return (
                    <div
                      key={track.externalId}
                      onClick={() => {
                        if (canPreview) togglePreview(track.externalId, track.previewUrl);
                      }}
                      title={
                        canPreview
                          ? isPlaying
                            ? "Tap to pause 30s preview"
                            : "Tap to play 30s preview"
                          : undefined
                      }
                      className={`group flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-colors ${isPlaying
                        ? "bg-[#2a0812]/80 border-[#e2b865]/75"
                        : "bg-black/40 border-[#e2b865]/20 hover:border-[#e2b865]/50"
                        } ${canPreview ? "cursor-pointer" : "cursor-default"}`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Square Album Art with Tap-to-Preview */}
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#e2b865]/35 bg-[#1b050b] flex items-center justify-center">
                          {track.artworkUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={track.artworkUrl}
                              alt={track.title}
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

                        <div className="min-w-0 text-left">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs sm:text-sm font-sans-clean font-semibold text-[#fff3d6] truncate">
                              {track.title}
                            </p>
                            {isPlaying && (
                              <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] font-sans-clean text-[#cdb9a0] truncate">
                            {track.artist}
                            {track.album ? ` • ${track.album}` : ""}
                          </p>
                          {canPreview && (
                            <span className="text-[10px] text-[#e2b865]/75 font-sans-clean">
                              {isPlaying ? "Playing 30s preview..." : "Tap to preview"}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={alreadyAdded || addingId === track.externalId}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddTrack(track);
                        }}
                        className={`px-3.5 py-1.5 rounded-full font-cinzel font-bold text-[10px] tracking-wider uppercase shrink-0 transition-all ${alreadyAdded
                          ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 cursor-default"
                          : "bg-gradient-to-r from-[#f2cf7e] to-[#c9983c] text-[#140307] hover:scale-105 cursor-pointer shadow-[0_0_12px_rgba(226,184,101,0.35)]"
                          }`}
                      >
                        {alreadyAdded
                          ? "✓ Added"
                          : addingId === track.externalId
                            ? "Adding..."
                            : "+ Add"}
                      </button>
                    </div>
                  );
                })
              )}

              {!searching && hasMoreResults && (
                <div className="pt-2 pb-4 text-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="px-5 py-2 rounded-full border border-[#e2b865]/50 bg-black/55 text-[#ffe2a0] hover:bg-[#e2b865]/15 font-cinzel font-bold text-[11px] tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {loadingMore ? "Loading more songs..." : "Load More Songs"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div >
  );
}