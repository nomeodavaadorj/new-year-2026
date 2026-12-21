import { NextRequest, NextResponse } from "next/server";
import {
  addSongToPlaylist,
  getPlaylist,
  PlaylistSort,
  VoteChoice,
  voteOnSong,
} from "@/lib/playlistStore";
import { isSupabaseConfigured } from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const voterId = searchParams.get("voterId");
    const sortParam = searchParams.get("sort");
    const sort: PlaylistSort = sortParam === "recent" ? "recent" : "top";
    const rawLimit = Number(searchParams.get("limit") || "0");
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : undefined;

    const songs = await getPlaylist(voterId, { sort, limit });
    return NextResponse.json({
      songs,
      sort,
      storage: isSupabaseConfigured() ? "supabase" : "local",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load playlist.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body?.title || !body?.artist) {
      return NextResponse.json(
        { error: "Song title and artist are required." },
        { status: 400 }
      );
    }

    const result = await addSongToPlaylist({
      externalId: String(body.externalId || ""),
      title: String(body.title),
      artist: String(body.artist),
      album: body.album ? String(body.album) : "",
      artworkUrl: body.artworkUrl ? String(body.artworkUrl) : "",
      previewUrl: body.previewUrl ? String(body.previewUrl) : "",
      durationMs: Number(body.durationMs) || 0,
      addedBy: body.addedBy ? String(body.addedBy) : "Guest",
      voterId: body.voterId ? String(body.voterId) : undefined,
    });

    return NextResponse.json({
      ...result,
      storage: isSupabaseConfigured() ? "supabase" : "local",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to add song to playlist.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const songId = String(body?.songId || "");
    const voterId = String(body?.voterId || "");
    const choice = body?.vote as VoteChoice;

    if (!songId || !voterId || (choice !== "W" && choice !== "L")) {
      return NextResponse.json(
        { error: "songId, voterId, and vote ('W' or 'L') are required." },
        { status: 400 }
      );
    }

    const result = await voteOnSong(songId, voterId, choice);
    if (!result) {
      return NextResponse.json({ error: "Song not found." }, { status: 404 });
    }

    return NextResponse.json({
      songs: result.songs,
      removedSong: result.removedSong,
      storage: isSupabaseConfigured() ? "supabase" : "local",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to record vote.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
