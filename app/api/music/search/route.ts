import { NextRequest, NextResponse } from "next/server";

export interface MusicSearchTrack {
  externalId: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  previewUrl: string;
  durationMs: number;
  source: "itunes" | "deezer" | "curated" | "manual";
}

interface MoodBatchConfig {
  country?: string;
  queriesPage1: string[];
  queriesPage2: string[];
}

const MOOD_BATCHES: Record<string, MoodBatchConfig> = {
  suggested: {
    queriesPage1: [
      "Dua Lipa Dance The Night",
      "Tame Impala Loser",
      "Kendrick Lamar SZA All The Stars",
      "The Weeknd São Paulo",
      "aespa Supernova",
      "Akon Smack That",
      "Chappell Roan Good Luck Babe",
      "Camerton 18 Nas",
      "Post Malone Swae Lee Sunflower",
      "A-Sound Forever",
      "Charli XCX 360",
      "Harry Styles As It Was",
      "Kanye West Lil Pump I Love It",
      "The Lemons Suuliin Uyanga",
    ],
    queriesPage2: [
      "Frank Ocean Pink White",
      "Olivia Rodrigo Vampire",
      "Tatar Boroo",
      "Tyler The Creator See You Again",
      "Lorde Royals",
      "Lady Gaga Bradley Cooper Shallow",
      "Magnolian",
      "Adele Skyfall",
      "PinkPantheress Ice Spice Boys a liar",
      "The Colors Mongolia",
      "Dominic Fike 3 Nights",
      "Rihanna Diamonds",
      "SZA Kill Bill",
      "Arctic Monkeys Do I Wanna Know",
      "Lady Gaga Poker Face",
    ],
  },
  mongolian: {
    country: "MN",
    queriesPage1: [
      "The Lemons Suuliin Uyanga",
      "The Lemons Khairtai",
      "A-Sound Chin Zurkhnii Khair",
      "Mixx Zoriulaad",
      "mxrningstar erh chuluu",
      "Opozit",
      "Ginjin Mrs M",
      "Camerton 18 Nas",
      "Tatar Hairiig Hundle",
      "The Colors Mongolia",
      "Magnolian",
      "Choi Joo",
    ],
    queriesPage2: [
      "The Lemons Zuudendee",
      "A-Sound Uyanga",
      "mxrningstar uurneesee chi",
      "Kiwi Amarhan",
      "AM-C",
      "3 Ohin",
      "Bold Mongol Pop Hairiin Huch",
      "Foux Ermegtei",
      "Enerel",
      "Ariunaa",
      "Mekh ZakhQ",
      "Opozit",
      "Lumino Bumbug",
      "Nomin Talst",
      "Opozit",
    ],
  },
  party: {
    queriesPage1: [
      "Charli XCX 360",
      "Charli XCX Guess Billie Eilish",
      "Fred again Delilah pull me out of this",
      "Peggy Gou It Goes Like Nanana",
      "Cortis Fashion",
      "Party rock Anthem",
      "PinkPantheress Boy's a liar Pt. 2",
      "The Weeknd Playboi Carti Timeless",
      "Tyla Water",
      "Kaytranada 10%",
      "Dracula Tame Impala",
      "Troye Sivan Rush",
      "Dillon Francis DJ Snake Get Low",
      "Drake Rich Baby Daddy",
      "aespa Supernova",
    ],
    queriesPage2: [
      "DJ Snake Taki taki",
      "Charli XCX Von dutch",
      "Amelie Lens Higher",
      "Central Cee Doja",
      "Disclosure Latch",
      "NewJeans Super Shy",
      "Rema Calm Down",
      "Doja Cat Paint The Town Red",
      "Calvin Harris Miracle",
      "Bicep Glue",
      "Ice Spice Deli",
      "Burna Boy Last Last",
      "I Hate Models Toro",
      "Rihanna We Found Love",
      "Dom Dolla Saving Up",
      "Azealia Banks 212",
    ],
  },
  pop: {
    queriesPage1: [
      "NewJeans Super Shy",
      "Chappell Roan Hot To Go",
      "Billie Eilish Birds Of A Feather",
      "Olivia Rodrigo Good 4 U",
      "SZA Snooze",
      "Dua Lipa Dont Start Now",
      "Taylor Swift Cruel Summer",
      "Charli XCX Apple",
      "Harry Styles Watermelon Sugar",
      "Ariana Grande thank u next",
      "Tate McRae Greedy",
      "The Weeknd Save Your Tears",
      "Doja Cat Say So",
      "Lorde Green Light",
    ],
    queriesPage2: [
      "Conan Gray Heather",
      "Katy Perry Last Friday Night",
      "Carly Rae Jepsen Run Away With Me",
      "One Direction Story of My Life",
      "5 Seconds of Summer Youngblood",
      "Rihanna Kiss It Better",
      "Justin Bieber Love Yourself",
      "Blackpink Pink Venom",
      "LE SSERAFIM Perfect Night",
      "Clairo Sofia",
      "Beabadoobee Coffee",
      "Bruno Mars Locked Out Of Heaven",
      "Lady Gaga Bad Romance",
      "Troye Sivan Youth",
    ],
  },
  millennial: {
    queriesPage1: [
      "Usher Yeah",
      "Rihanna Umbrella",
      "Ke$ha Die Young",
      "Rihanna Where have you been ",
      "Nelly Furtado Promiscuous",
      "Timbaland The Way I Are",
      "Rihanna S&M",
      "Justin Timberlake SexyBack",
      "Britney Spears Toxic",
      "Black Eyed Peas I Gotta Feeling",
      "Lady Gaga Just Dance",
      "OutKast Hey Ya",
      "Sean Paul Temperature",
      "Gwen Stefani Hollaback Girl",
      "Flo Rida Low",
      "Katy Perry Hot N Cold",
      "Shakira Hips Dont Lie",
    ],
    queriesPage2: [
      "Akon Smack That",
      "Pitbull I know you want me",
      "Ne-Yo Closer",
      "Kesha TiK ToK",
      "Taio Cruz Break Your Heart",
      "50 Cent In Da Club",
      "Kanye West Stronger",
      "Chris Brown Forever",
      "T-Pain Buy U A Drank",
      "Fergie Glamorous",
      "Estelle American Boy",
      "Cascada Everytime We Touch",
      "Miley Cyrus Party In The USA",
      "Pitbull Hotel Room Service",
      "The Killers Mr Brightside",
      "Daft Punk One More Time",
    ],
  },
  hiphop: {
    queriesPage1: [
      "Kendrick Lamar Not Like Us",
      "Tyler The Creator EARFQUAKE",
      "SZA Kill Bill",
      "Travis Scott FE!N",
      "Frank Ocean Chanel",
      "Drake One Dance",
      "Playboi Carti Sky",
      "Childish Gambino Redbone",
      "Kendrick Lamar SZA All The Stars",
      "Don Toliver After Party",
      "A$AP Rocky Praise The Lord",
      "Doja Cat Paint The Town Red",
      "Metro Boomin Creepin",
      "Kanye West Flashing Lights",
      "OutKast Ms Jackson",
    ],
    queriesPage2: [
      "Steve Lacy Bad Habit",
      "Brent Faiyaz Dead Man Walking",
      "Daniel Caesar Best Part",
      "Kali Uchis Telepatia",
      "Post Malone Sunflower",
      "Mac Miller The Spins",
      "21 Savage a lot",
      "Future Mask Off",
      "Frank Ocean Nights",
      "Kid Cudi Pursuit Of Happiness",
      "Nicki Minaj Super Bass",
      "Megan Thee Stallion Savage",
      "Eminem Mockingbird",
      "50 Cent In Da Club",
      "Rihanna Work",
      "Pharrell Williams Happy",
    ],
  },
};

const CURATED_FALLBACK: MusicSearchTrack[] = [
  { externalId: "curated-1", title: "What Was I Made For?", artist: "Billie Eilish", album: "Barbie (Oscar Winner)", artworkUrl: "", previewUrl: "", durationMs: 222000, source: "curated" },
  { externalId: "curated-2", title: "Dance The Night", artist: "Dua Lipa", album: "Barbie The Album", artworkUrl: "", previewUrl: "", durationMs: 176000, source: "curated" },
  { externalId: "curated-3", title: "Espresso", artist: "Sabrina Carpenter", album: "Short n' Sweet", artworkUrl: "", previewUrl: "", durationMs: 175000, source: "curated" },
  { externalId: "curated-4", title: "All the Stars", artist: "Kendrick Lamar & SZA", album: "Black Panther (Oscar Nominee)", artworkUrl: "", previewUrl: "", durationMs: 232000, source: "curated" },
  { externalId: "curated-5", title: "Young and Beautiful", artist: "Lana Del Rey", album: "The Great Gatsby", artworkUrl: "", previewUrl: "", durationMs: 236000, source: "curated" },
  { externalId: "curated-6", title: "Shallow", artist: "Lady Gaga & Bradley Cooper", album: "A Star Is Born (Oscar Winner)", artworkUrl: "", previewUrl: "", durationMs: 215000, source: "curated" },
  { externalId: "curated-7", title: "Sunflower", artist: "Post Malone & Swae Lee", album: "Spider-Man: Into the Spider-Verse", artworkUrl: "", previewUrl: "", durationMs: 158000, source: "curated" },
  { externalId: "curated-8", title: "Good Luck, Babe!", artist: "Chappell Roan", album: "Good Luck, Babe!", artworkUrl: "", previewUrl: "", durationMs: 218000, source: "curated" },
  { externalId: "curated-9", title: "Blinding Lights", artist: "The Weeknd", album: "After Hours", artworkUrl: "", previewUrl: "", durationMs: 200000, source: "curated" },
  { externalId: "curated-10", title: "360", artist: "Charli XCX", album: "BRAT", artworkUrl: "", previewUrl: "", durationMs: 133000, source: "curated" },
  { externalId: "curated-11", title: "As It Was", artist: "Harry Styles", album: "Harry's House", artworkUrl: "", previewUrl: "", durationMs: 167000, source: "curated" },
  { externalId: "curated-12", title: "Pink + White", artist: "Frank Ocean", album: "Blonde", artworkUrl: "", previewUrl: "", durationMs: 184000, source: "curated" },
  { externalId: "curated-13", title: "Sweater Weather", artist: "The Neighbourhood", album: "I Love You.", artworkUrl: "", previewUrl: "", durationMs: 240000, source: "curated" },
  { externalId: "curated-14", title: "See You Again", artist: "Tyler, The Creator & Kali Uchis", album: "Flower Boy", artworkUrl: "", previewUrl: "", durationMs: 180000, source: "curated" },
  { externalId: "curated-15", title: "Ribs", artist: "Lorde", album: "Pure Heroine", artworkUrl: "", previewUrl: "", durationMs: 258000, source: "curated" },
  { externalId: "curated-16", title: "Skyfall", artist: "Adele", album: "Skyfall (Oscar Winner)", artworkUrl: "", previewUrl: "", durationMs: 286000, source: "curated" },
  { externalId: "curated-17", title: "Kill Bill", artist: "SZA", album: "SOS", artworkUrl: "", previewUrl: "", durationMs: 153000, source: "curated" },
  { externalId: "curated-18", title: "Super Shy", artist: "NewJeans", album: "Get Up", artworkUrl: "", previewUrl: "", durationMs: 154000, source: "curated" },
  { externalId: "curated-19", title: "505", artist: "Arctic Monkeys", album: "Favourite Worst Nightmare", artworkUrl: "", previewUrl: "", durationMs: 253000, source: "curated" },
  { externalId: "curated-20", title: "Teenage Dream", artist: "Katy Perry", album: "Teenage Dream", artworkUrl: "", previewUrl: "", durationMs: 227000, source: "curated" },
  { externalId: "curated-21", title: "I'm Just Ken", artist: "Ryan Gosling", album: "Barbie (Oscar Nominee)", artworkUrl: "", previewUrl: "", durationMs: 222000, source: "curated" },
  { externalId: "curated-22", title: "Levitating", artist: "Dua Lipa", album: "Future Nostalgia", artworkUrl: "", previewUrl: "", durationMs: 203000, source: "curated" },
  { externalId: "curated-23", title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", artworkUrl: "", previewUrl: "", durationMs: 243000, source: "curated" },
  { externalId: "curated-24", title: "Bad Habit", artist: "Steve Lacy", album: "Gemini Rights", artworkUrl: "", previewUrl: "", durationMs: 232000, source: "curated" },
  { externalId: "curated-25", title: "18 Nas", artist: "Camerton", album: "Camerton Classics", artworkUrl: "", previewUrl: "", durationMs: 245000, source: "curated" },
  { externalId: "curated-26", title: "Boroo", artist: "Tatar", album: "Tatar", artworkUrl: "", previewUrl: "", durationMs: 220000, source: "curated" },
  { externalId: "curated-27", title: "Asuudal", artist: "Ginjin & Mrs M", album: "Single", artworkUrl: "", previewUrl: "", durationMs: 195000, source: "curated" },
  { externalId: "curated-28", title: "Suuliin Uyanga", artist: "The Lemons", album: "III", artworkUrl: "", previewUrl: "", durationMs: 240000, source: "curated" },
  { externalId: "curated-29", title: "Forever", artist: "A-Sound", album: "Release", artworkUrl: "", previewUrl: "", durationMs: 230000, source: "curated" },
  { externalId: "curated-30", title: "hun", artist: "mxrningstar", album: "hun", artworkUrl: "", previewUrl: "", durationMs: 300000, source: "curated" },
];


interface ITunesResult {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
}

interface DeezerResult {
  id?: number;
  title?: string;
  artist?: { name?: string };
  album?: { title?: string; cover_medium?: string };
  preview?: string;
  duration?: number;
}

const JUNK_PATTERN =
  /\b(karaoke|tribute|cover band|made famous by|originally performed|instrumental version|8-bit|lullaby|ringtone)\b/i;

function isCleanTrack(title: string, artist: string, album: string): boolean {
  return (
    !JUNK_PATTERN.test(title) &&
    !JUNK_PATTERN.test(artist) &&
    !JUNK_PATTERN.test(album)
  );
}

function deduplicateTracks(tracks: MusicSearchTrack[]): MusicSearchTrack[] {
  const seen = new Set<string>();
  const unique: MusicSearchTrack[] = [];
  for (const t of tracks) {
    const key = `${t.title.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim()}::${t.artist
      .toLowerCase()
      .split(",")[0]
      .split("&")[0]
      .trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(t);
    }
  }
  return unique;
}

// Simple in-memory TTL cache for mood batches (1 hour)
const moodCache = new Map<string, { tracks: MusicSearchTrack[]; expiresAt: number }>();

async function searchITunes(
  term: string,
  limit = 40,
  offset = 0,
  country?: string
): Promise<MusicSearchTrack[]> {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", term);
  url.searchParams.set("media", "music");
  url.searchParams.set("entity", "song");
  url.searchParams.set("limit", String(limit));
  if (country) {
    url.searchParams.set("country", country);
  }
  if (offset > 0) {
    url.searchParams.set("offset", String(offset));
  }

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(5500),
  });

  if (!res.ok) return [];
  const data = (await res.json()) as { results?: ITunesResult[] };
  if (!Array.isArray(data.results)) return [];

  return data.results
    .filter(
      (item) =>
        item.trackName &&
        item.artistName &&
        isCleanTrack(
          item.trackName,
          item.artistName,
          item.collectionName || ""
        )
    )
    .map((item) => ({
      externalId: `itunes-${item.trackId ?? `${item.trackName}-${item.artistName}`}`,
      title: item.trackName || "Unknown Title",
      artist: item.artistName || "Unknown Artist",
      album: item.collectionName || "",
      artworkUrl: (item.artworkUrl100 || "").replace("100x100bb", "200x200bb"),
      previewUrl: item.previewUrl || "",
      durationMs: item.trackTimeMillis || 0,
      source: "itunes" as const,
    }));
}

async function searchDeezer(
  term: string,
  limit = 40,
  offset = 0
): Promise<MusicSearchTrack[]> {
  const url = new URL("https://api.deezer.com/search");
  url.searchParams.set("q", term);
  url.searchParams.set("limit", String(limit));
  if (offset > 0) {
    url.searchParams.set("index", String(offset));
  }

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(5500),
  });

  if (!res.ok) return [];
  const data = (await res.json()) as { data?: DeezerResult[] };
  if (!Array.isArray(data.data)) return [];

  return data.data
    .filter(
      (item) =>
        item.title &&
        item.artist?.name &&
        isCleanTrack(item.title, item.artist.name, item.album?.title || "")
    )
    .map((item) => ({
      externalId: `deezer-${item.id ?? `${item.title}-${item.artist?.name}`}`,
      title: item.title || "Unknown Title",
      artist: item.artist?.name || "Unknown Artist",
      album: item.album?.title || "",
      artworkUrl: item.album?.cover_medium || "",
      previewUrl: item.preview || "",
      durationMs: (item.duration || 0) * 1000,
      source: "deezer" as const,
    }));
}

async function searchYouTubeFallback(
  query: string,
  maxResults = 8
): Promise<MusicSearchTrack[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return [];

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("q", `${query} official audio`);
  url.searchParams.set("type", "video");
  url.searchParams.set("videoCategoryId", "10");
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("key", apiKey);

  const res = await fetch(url.toString(), {
    signal: AbortSignal.timeout(5500),
  });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    items?: Array<{
      id?: { videoId?: string };
      snippet?: {
        title?: string;
        channelTitle?: string;
        thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
      };
    }>;
  };

  return (data.items || [])
    .filter((item) => item.id?.videoId && item.snippet?.title)
    .map((item) => ({
      externalId: `yt-${item.id!.videoId}`,
      title: item.snippet!.title!,
      artist: item.snippet!.channelTitle || "YouTube",
      album: "YouTube",
      artworkUrl:
        item.snippet!.thumbnails?.high?.url ||
        item.snippet!.thumbnails?.medium?.url ||
        "",
      previewUrl: `https://www.youtube.com/watch?v=${item.id!.videoId}`,
      durationMs: 0,
      source: "curated" as const,
    }));
}

async function fetchCuratedMoodTracks(
  mood: string,
  page: number
): Promise<{ tracks: MusicSearchTrack[]; hasMore: boolean }> {
  const batch = MOOD_BATCHES[mood] || MOOD_BATCHES.suggested;
  const queries = page <= 1 ? batch.queriesPage1 : batch.queriesPage2;
  const hasMore = page <= 1 && batch.queriesPage2.length > 0;

  const cacheKey = `${mood}:p${page}`;
  const cached = moodCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { tracks: cached.tracks, hasMore };
  }

  const settled = await Promise.allSettled(
    queries.map((q) => searchITunes(q, 3, 0, batch.country))
  );

  const buckets = settled
    .filter(
      (r): r is PromiseFulfilledResult<MusicSearchTrack[]> =>
        r.status === "fulfilled" && r.value.length > 0
    )
    .map((r) => r.value);

  const interleaved: MusicSearchTrack[] = [];
  const maxDepth = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxDepth; i++) {
    for (const bucket of buckets) {
      if (bucket[i]) interleaved.push(bucket[i]);
    }
  }

  let tracks = deduplicateTracks(interleaved);

  if (tracks.length === 0) {
    const deezerSettled = await Promise.allSettled(
      queries.slice(0, 6).map((q) => searchDeezer(q, 6, 0))
    );
    const deezerFlat = deezerSettled
      .filter(
        (r): r is PromiseFulfilledResult<MusicSearchTrack[]> =>
          r.status === "fulfilled"
      )
      .flatMap((r) => r.value);
    tracks = deduplicateTracks(deezerFlat);
  }

  if (tracks.length > 0) {
    moodCache.set(cacheKey, {
      tracks,
      expiresAt: Date.now() + 60 * 60 * 1000,
    });
  }

  return { tracks, hasMore };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").trim();
  const mood = (searchParams.get("mood") || "suggested").toLowerCase();
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  try {
    if (rawQuery) {
      const limit = 35;
      const offset = (page - 1) * limit;
      const isCyrillic = /[а-яА-ЯөӨүҮёЁ]/.test(rawQuery);
      let tracks = await searchITunes(
        rawQuery,
        limit,
        offset,
        isCyrillic ? "MN" : undefined
      );
      if (tracks.length === 0 && isCyrillic) {
        tracks = await searchITunes(rawQuery, limit, offset);
      }
      if (tracks.length === 0) {
        tracks = await searchDeezer(rawQuery, limit, offset);
      }
      if (tracks.length === 0 && page === 1) {
        tracks = await searchYouTubeFallback(rawQuery, 8);
      }
      tracks = deduplicateTracks(tracks);

      if (tracks.length > 0 || page > 1) {
        return NextResponse.json({
          tracks,
          query: rawQuery,
          page,
          hasMore: tracks.length >= 20 && page < 3,
        });
      }
    } else {
      const { tracks, hasMore } = await fetchCuratedMoodTracks(mood, page);
      if (tracks.length > 0) {
        return NextResponse.json({
          tracks,
          mood,
          page,
          hasMore,
        });
      }
    }
  } catch {
    // Fall through to curated fallback if upstream API is unreachable
  }

  const lower = rawQuery.toLowerCase();
  const fallback = lower
    ? CURATED_FALLBACK.filter(
      (t) =>
        t.title.toLowerCase().includes(lower) ||
        t.artist.toLowerCase().includes(lower)
    )
    : CURATED_FALLBACK;

  return NextResponse.json({
    tracks: page === 1 ? fallback : [],
    query: rawQuery || mood,
    page,
    hasMore: false,
    offlineFallback: true,
  });
}