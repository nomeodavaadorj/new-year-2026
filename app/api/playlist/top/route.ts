import { NextRequest, NextResponse } from "next/server";
import { getTopPlaylistSongs } from "@/lib/playlistStore";
import { isSupabaseConfigured } from "@/lib/supabaseServer";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const voterId = searchParams.get("voterId");
    const rawLimit = searchParams.get("limit");
    const parsedLimit = rawLimit === "all" ? 0 : Number(rawLimit ?? "10");
    const limit =
      Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.min(100, Math.floor(parsedLimit))
        : 0;

    const songs = await getTopPlaylistSongs(voterId, limit);
    return NextResponse.json({
      songs,
      count: songs.length,
      storage: isSupabaseConfigured() ? "supabase" : "local",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load top songs.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
