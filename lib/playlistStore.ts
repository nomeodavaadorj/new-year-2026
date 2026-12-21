import { promises as fs } from "fs";
import path from "path";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabaseServer";

export type VoteChoice = "W" | "L";
export type PlaylistSort = "top" | "recent";
export const MAX_LOSSES = 15;

export interface PlaylistQueryOptions {
  sort?: PlaylistSort;
  limit?: number;
}

function sortAndLimitSongs(
  songs: PublicPlaylistSong[],
  options?: PlaylistQueryOptions
): PublicPlaylistSong[] {
  const sort = options?.sort ?? "top";
  const sorted = [...songs].sort((a, b) => {
    if (sort === "recent") {
      return b.createdAt - a.createdAt;
    }
    if (b.score !== a.score) return b.score - a.score;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.createdAt - a.createdAt;
  });

  if (options?.limit && options.limit > 0) {
    return sorted.slice(0, options.limit);
  }
  return sorted;
}

export interface PlaylistSong {
  id: string;
  externalId: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string;
  durationMs: number;
  addedBy: string;
  createdAt: number;
  votes: Record<string, VoteChoice>;
}

export interface PublicPlaylistSong {
  id: string;
  externalId: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string;
  durationMs: number;
  addedBy: string;
  createdAt: number;
  wins: number;
  losses: number;
  score: number;
  myVote: VoteChoice | null;
}

export interface AddSongInput {
  externalId: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  previewUrl?: string;
  durationMs?: number;
  addedBy?: string;
  voterId?: string;
}

interface SongRow {
  id: string;
  external_id: string;
  title: string;
  artist: string;
  album: string;
  artwork_url: string;
  preview_url: string;
  duration_ms: number;
  added_by: string;
  created_at: string;
}

interface VoteRow {
  song_id: string;
  voter_id: string;
  vote: VoteChoice;
}

async function getSupabasePlaylist(
  voterId?: string | null,
  options?: PlaylistQueryOptions
): Promise<PublicPlaylistSong[]> {
  const supabase = getSupabaseAdmin();

  const [songsRes, votesRes] = await Promise.all([
    supabase
      .from("playlist_songs")
      .select(
        "id, external_id, title, artist, album, artwork_url, preview_url, duration_ms, added_by, created_at"
      )
      .order("created_at", { ascending: false }),
    supabase.from("playlist_votes").select("song_id, voter_id, vote"),
  ]);

  if (songsRes.error) {
    throw new Error(`Supabase songs query failed: ${songsRes.error.message}`);
  }
  if (votesRes.error) {
    throw new Error(`Supabase votes query failed: ${votesRes.error.message}`);
  }

  const votesBySong = new Map<
    string,
    { wins: number; losses: number; myVote: VoteChoice | null }
  >();

  for (const row of (votesRes.data || []) as VoteRow[]) {
    let entry = votesBySong.get(row.song_id);
    if (!entry) {
      entry = { wins: 0, losses: 0, myVote: null };
      votesBySong.set(row.song_id, entry);
    }
    if (row.vote === "W") entry.wins += 1;
    else if (row.vote === "L") entry.losses += 1;

    if (voterId && row.voter_id === voterId) {
      entry.myVote = row.vote;
    }
  }

  const mapped = ((songsRes.data || []) as SongRow[])
    .map((row) => {
      const counts = votesBySong.get(row.id) || {
        wins: 0,
        losses: 0,
        myVote: null,
      };
      return {
        id: row.id,
        externalId: row.external_id,
        title: row.title,
        artist: row.artist,
        album: row.album || "",
        artworkUrl: row.artwork_url || "",
        previewUrl: row.preview_url || "",
        durationMs: row.duration_ms || 0,
        addedBy: row.added_by || "Guest",
        createdAt: new Date(row.created_at).getTime() || Date.now(),
        wins: counts.wins,
        losses: counts.losses,
        score: counts.wins - counts.losses,
        myVote: counts.myVote,
      };
    })
    .filter((s) => s.losses < MAX_LOSSES);

  return sortAndLimitSongs(mapped, options);
}

async function addSongToSupabase(
  input: AddSongInput
): Promise<{ songs: PublicPlaylistSong[]; duplicate: boolean; addedId: string }> {
  const supabase = getSupabaseAdmin();
  const title = input.title.trim().slice(0, 120);
  const artist = input.artist.trim().slice(0, 120);
  const id = `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const externalId = (input.externalId || id).trim();

  // Check duplicate by external_id or case-insensitive title + artist
  const { data: existingRows, error: lookupError } = await supabase
    .from("playlist_songs")
    .select("id, external_id, title, artist");

  if (lookupError) {
    throw new Error(`Supabase duplicate check failed: ${lookupError.message}`);
  }

  const normalizedTitle = title.toLowerCase();
  const normalizedArtist = artist.toLowerCase();
  const existing = (existingRows || []).find(
    (r) =>
      r.external_id === externalId ||
      (r.title.trim().toLowerCase() === normalizedTitle &&
        r.artist.trim().toLowerCase() === normalizedArtist)
  );

  if (existing) {
    return {
      songs: await getSupabasePlaylist(input.voterId),
      duplicate: true,
      addedId: existing.id,
    };
  }

  const { error: insertError } = await supabase.from("playlist_songs").insert({
    id,
    external_id: externalId,
    title,
    artist,
    album: (input.album || "").trim().slice(0, 120),
    artwork_url: (input.artworkUrl || "").trim(),
    preview_url: (input.previewUrl || "").trim(),
    duration_ms: typeof input.durationMs === "number" ? Math.round(input.durationMs) : 0,
    added_by: (input.addedBy || "Guest").trim().slice(0, 40) || "Guest",
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return {
        songs: await getSupabasePlaylist(input.voterId),
        duplicate: true,
        addedId: externalId,
      };
    }
    throw new Error(`Supabase insert song failed: ${insertError.message}`);
  }

  if (input.voterId) {
    await supabase.from("playlist_votes").upsert(
      {
        song_id: id,
        voter_id: input.voterId,
        vote: "W",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "song_id,voter_id" }
    );
  }

  return {
    songs: await getSupabasePlaylist(input.voterId),
    duplicate: false,
    addedId: id,
  };
}

export interface VoteResult {
  songs: PublicPlaylistSong[];
  removedSong: { id: string; title: string } | null;
}

async function voteOnSupabaseSong(
  songId: string,
  voterId: string,
  choice: VoteChoice
): Promise<VoteResult | null> {
  const supabase = getSupabaseAdmin();

  const { data: songRow, error: songErr } = await supabase
    .from("playlist_songs")
    .select("id, title")
    .eq("id", songId)
    .maybeSingle();

  if (songErr) {
    throw new Error(`Supabase song lookup failed: ${songErr.message}`);
  }
  if (!songRow) return null;

  const { data: existingVote, error: voteLookupErr } = await supabase
    .from("playlist_votes")
    .select("vote")
    .eq("song_id", songId)
    .eq("voter_id", voterId)
    .maybeSingle();

  if (voteLookupErr) {
    throw new Error(`Supabase vote lookup failed: ${voteLookupErr.message}`);
  }

  if (existingVote?.vote === choice) {
    const { error: deleteErr } = await supabase
      .from("playlist_votes")
      .delete()
      .eq("song_id", songId)
      .eq("voter_id", voterId);
    if (deleteErr) {
      throw new Error(`Supabase vote delete failed: ${deleteErr.message}`);
    }
  } else {
    const { error: upsertErr } = await supabase.from("playlist_votes").upsert(
      {
        song_id: songId,
        voter_id: voterId,
        vote: choice,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "song_id,voter_id" }
    );
    if (upsertErr) {
      throw new Error(`Supabase vote upsert failed: ${upsertErr.message}`);
    }
  }

  const { count: lossCount, error: lossErr } = await supabase
    .from("playlist_votes")
    .select("*", { count: "exact", head: true })
    .eq("song_id", songId)
    .eq("vote", "L");

  if (lossErr) {
    throw new Error(`Supabase loss count failed: ${lossErr.message}`);
  }

  let removedSong: { id: string; title: string } | null = null;

  if ((lossCount ?? 0) >= MAX_LOSSES) {
    const { error: votesDelErr } = await supabase
      .from("playlist_votes")
      .delete()
      .eq("song_id", songId);
    if (votesDelErr) {
      throw new Error(`Supabase votes cleanup failed: ${votesDelErr.message}`);
    }

    const { error: songDelErr } = await supabase
      .from("playlist_songs")
      .delete()
      .eq("id", songId);
    if (songDelErr) {
      throw new Error(`Supabase song delete failed: ${songDelErr.message}`);
    }

    removedSong = { id: songRow.id, title: songRow.title };
  }

  return {
    songs: await getSupabasePlaylist(voterId),
    removedSong,
  };
}
const DATA_FILE = path.join(process.cwd(), ".data", "playlist.json");

const INITIAL_SONGS: PlaylistSong[] = [
  {
    id: "seed-uptown-funk",
    externalId: "seed-uptown-funk",
    title: "Uptown Funk (feat. Bruno Mars)",
    artist: "Mark Ronson",
    album: "Uptown Special",
    artworkUrl: "",
    previewUrl: "",
    durationMs: 270000,
    addedBy: "DJ Nuit Rouge",
    createdAt: 1733400000000,
    votes: { "seed-1": "W", "seed-2": "W", "seed-3": "W" },
  },
  {
    id: "seed-blinding-lights",
    externalId: "seed-blinding-lights",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    artworkUrl: "",
    previewUrl: "",
    durationMs: 200000,
    addedBy: "Gala Host",
    createdAt: 1733400060000,
    votes: { "seed-1": "W", "seed-2": "W" },
  },
  {
    id: "seed-levitating",
    externalId: "seed-levitating",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    artworkUrl: "",
    previewUrl: "",
    durationMs: 203000,
    addedBy: "Red Carpet Crew",
    createdAt: 1733400120000,
    votes: { "seed-1": "W" },
  },
];

let memoryStore: PlaylistSong[] | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function loadLocalStore(): Promise<PlaylistSong[]> {
  if (memoryStore) return memoryStore;

  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      memoryStore = parsed;
      return memoryStore;
    }
  } catch {
    // Initialize with seed data
  }

  memoryStore = INITIAL_SONGS.map((s) => ({ ...s, votes: { ...s.votes } }));
  await persistLocalStore(memoryStore);
  return memoryStore;
}

async function persistLocalStore(songs: PlaylistSong[]): Promise<void> {
  writeQueue = writeQueue
    .then(async () => {
      try {
        await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
        await fs.writeFile(DATA_FILE, JSON.stringify(songs, null, 2), "utf8");
      } catch {
        // Ignore on read-only filesystems
      }
    })
    .catch(() => { });
  return writeQueue;
}

function toPublicSongs(
  songs: PlaylistSong[],
  voterId?: string | null,
  options?: PlaylistQueryOptions
): PublicPlaylistSong[] {
  const mapped = songs
    .map((song) => {
      let wins = 0;
      let losses = 0;
      for (const v of Object.values(song.votes)) {
        if (v === "W") wins += 1;
        else if (v === "L") losses += 1;
      }
      const myVote = voterId && song.votes[voterId] ? song.votes[voterId] : null;
      return {
        id: song.id,
        externalId: song.externalId,
        title: song.title,
        artist: song.artist,
        album: song.album,
        artworkUrl: song.artworkUrl,
        previewUrl: song.previewUrl,
        durationMs: song.durationMs,
        addedBy: song.addedBy,
        createdAt: song.createdAt,
        wins,
        losses,
        score: wins - losses,
        myVote,
      };
    })
    .filter((s) => s.losses < MAX_LOSSES);

  return sortAndLimitSongs(mapped, options);
}

export async function getPlaylist(
  voterId?: string | null,
  options?: PlaylistQueryOptions
): Promise<PublicPlaylistSong[]> {
  if (isSupabaseConfigured()) {
    return getSupabasePlaylist(voterId, options);
  }
  const songs = await loadLocalStore();
  return toPublicSongs(songs, voterId, options);
}

export async function getTopPlaylistSongs(
  voterId?: string | null,
  limit = 10
): Promise<PublicPlaylistSong[]> {
  return getPlaylist(voterId, { sort: "top", limit });
}

export async function addSongToPlaylist(
  input: AddSongInput
): Promise<{ songs: PublicPlaylistSong[]; duplicate: boolean; addedId: string }> {
  if (isSupabaseConfigured()) {
    return addSongToSupabase(input);
  }

  const songs = await loadLocalStore();
  const normalizedTitle = input.title.trim().toLowerCase();
  const normalizedArtist = input.artist.trim().toLowerCase();

  const existing = songs.find(
    (s) =>
      (input.externalId && s.externalId === input.externalId) ||
      (s.title.trim().toLowerCase() === normalizedTitle &&
        s.artist.trim().toLowerCase() === normalizedArtist)
  );

  if (existing) {
    return {
      songs: toPublicSongs(songs, input.voterId),
      duplicate: true,
      addedId: existing.id,
    };
  }

  const id = `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const initialVotes: Record<string, VoteChoice> = {};
  if (input.voterId) {
    initialVotes[input.voterId] = "W";
  }

  const newSong: PlaylistSong = {
    id,
    externalId: input.externalId || id,
    title: input.title.trim().slice(0, 120),
    artist: input.artist.trim().slice(0, 120),
    album: (input.album || "").trim().slice(0, 120),
    artworkUrl: (input.artworkUrl || "").trim(),
    previewUrl: (input.previewUrl || "").trim(),
    durationMs: typeof input.durationMs === "number" ? input.durationMs : 0,
    addedBy: (input.addedBy || "Guest").trim().slice(0, 40) || "Guest",
    createdAt: Date.now(),
    votes: initialVotes,
  };

  songs.unshift(newSong);
  await persistLocalStore(songs);

  return {
    songs: toPublicSongs(songs, input.voterId),
    duplicate: false,
    addedId: id,
  };
}

export async function voteOnSong(
  songId: string,
  voterId: string,
  choice: VoteChoice
): Promise<VoteResult | null> {
  if (isSupabaseConfigured()) {
    return voteOnSupabaseSong(songId, voterId, choice);
  }

  const songs = await loadLocalStore();
  const idx = songs.findIndex((s) => s.id === songId);
  if (idx === -1) return null;

  const target = songs[idx];
  const current = target.votes[voterId];
  if (current === choice) {
    delete target.votes[voterId];
  } else {
    target.votes[voterId] = choice;
  }

  const lossCount = Object.values(target.votes).filter((v) => v === "L").length;
  let removedSong: { id: string; title: string } | null = null;
  if (lossCount >= MAX_LOSSES) {
    removedSong = { id: target.id, title: target.title };
    songs.splice(idx, 1);
  }

  await persistLocalStore(songs);
  return {
    songs: toPublicSongs(songs, voterId),
    removedSong,
  };
}
