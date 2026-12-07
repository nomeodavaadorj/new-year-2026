create table if not exists public.playlist_songs (
  id text primary key,
  external_id text not null unique,
  title text not null,
  artist text not null,
  album text not null default '',
  artwork_url text not null default '',
  preview_url text not null default '',
  duration_ms integer not null default 0,
  added_by text not null default 'Guest',
  created_at timestamptz not null default now()
);

create table if not exists public.playlist_votes (
  song_id text not null references public.playlist_songs(id) on delete cascade,
  voter_id text not null,
  vote text not null check (vote in ('W', 'L')),
  updated_at timestamptz not null default now(),
  primary key (song_id, voter_id)
);

create index if not exists idx_playlist_songs_created_at
  on public.playlist_songs (created_at desc);

create index if not exists idx_playlist_votes_song_id
  on public.playlist_votes (song_id);
alter table public.playlist_songs enable row level security;
alter table public.playlist_votes enable row level security;

insert into public.playlist_songs (id, external_id, title, artist, album, duration_ms, added_by)
values
  ('seed-blinding-lights', 'seed-blinding-lights', 'Blinding Lights', 'The Weeknd', 'After Hours', 200000, 'Party Host'),
  ('seed-levitating', 'seed-levitating', 'Levitating', 'Dua Lipa', 'Future Nostalgia', 203000, 'Red Carpet Crew')
on conflict (external_id) do nothing;
