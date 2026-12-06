-- Listings and the shared map layer for Somewhere Easy.
--
-- NOT APPLIED ANYWHERE YET. No database is provisioned or connected. The site
-- reads the same data from files through the repository in
-- src/lib/listings/repository.ts. When Mike decides to move to Postgres:
--
--   1. Create a Supabase project (or any Postgres with PostGIS) and run this file.
--   2. Run `npm run listings:sql` and load supabase/seed.sql.
--   3. Write a Postgres implementation of the Repository interface
--      (src/lib/listings/types.ts) and return it from repo(). No page changes.
--
-- Geometry is PostGIS, SRID 4326 (plain longitude and latitude), which is what
-- GeoJSON uses, so the map can read it with st_asgeojson() unchanged.
-- Nothing here stores an ease score. Listings carry "good to know" notes instead.

create extension if not exists postgis with schema extensions;

-- Cities that have listings. The guide itself (text, months, costs) stays in the content files.
create table public.cities (
  slug text primary key,
  name text not null,
  local_name text,
  time_zone text not null,
  currency_symbol text not null,
  center extensions.geometry(Point, 4326) not null,
  zoom numeric(4, 1) not null,
  bounds extensions.geometry(Polygon, 4326) not null
);

-- Neighborhoods, as rough outlines we drew ourselves. Not official boundaries.
create table public.map_areas (
  id text primary key, -- "<city>/<slug>"
  city_slug text not null references public.cities (slug) on delete cascade,
  slug text not null,
  name text not null,
  covers text,
  -- 'described' when the city guide's Stay page writes about it, 'listed' when it only groups listings.
  guide_role text not null default 'listed' check (guide_role in ('described', 'listed')),
  center extensions.geometry(Point, 4326) not null,
  shape extensions.geometry(Polygon, 4326),
  unique (city_slug, slug)
);
create index map_areas_shape_idx on public.map_areas using gist (shape);

-- Airports, stations and other fixed points the guides mention.
create table public.map_points (
  id text primary key, -- "<city>/<slug>"
  city_slug text not null references public.cities (slug) on delete cascade,
  slug text not null,
  kind text not null check (kind in ('airport', 'station', 'metro', 'landmark')),
  name text not null,
  serves text,
  position extensions.geometry(Point, 4326) not null,
  sources jsonb not null default '[]',
  unique (city_slug, slug)
);
create index map_points_position_idx on public.map_points using gist (position);
create index map_points_kind_idx on public.map_points (city_slug, kind);

create table public.listings (
  id text primary key, -- "<city>/<category>/<slug>"
  city_slug text not null references public.cities (slug) on delete cascade,
  category text not null check (category in ('things-to-do', 'food', 'where-to-stay', 'events')),
  slug text not null,
  type text not null,
  name text not null,
  local_name text,
  area_id text not null references public.map_areas (id),
  tags text[] not null default '{}',
  short text not null,
  long text not null,
  good_to_know text[] not null default '{}',
  good_for text[] not null default '{}',
  -- 0 is free. What 1 to 4 mean depends on the category (src/lib/listings/taxonomy.ts).
  price_level smallint not null check (price_level between 0 and 4),
  pick text check (pick in ('must', 'worth')),
  time_needed text,
  book_ahead text,
  -- {"kind":"always"}, {"kind":"weekly","week":[...seven days, Monday first...],"raw":"..."} or {"kind":"text","raw":"..."}
  hours jsonb,
  -- Events repeat every year: the months, the rule in words, and a day only when the calendar fixes one.
  event_months smallint[],
  event_rule text,
  event_fixed jsonb,
  venue text,
  address text,
  position extensions.geometry(Point, 4326) not null,
  -- 'approximate' when the pin marks a starting point or a general area, not a front door.
  position_precision text not null default 'exact' check (position_precision in ('exact', 'approximate')),
  wheelchair text check (wheelchair in ('yes', 'limited', 'no')),
  -- [{"kind":"official"|"booking"|"wikipedia","url":"..."}]
  links jsonb not null default '[]',
  -- [{"source":"editorial"|"guide"|"osm"|"wikidata"|"commons","fields":[...],"url":"..."}]
  sources jsonb not null default '[]',
  -- Everything is 'sample' until an editor has checked it. 'hidden' takes a listing off the site.
  status text not null default 'sample' check (status in ('sample', 'verified', 'hidden')),
  verified_at date,
  retrieved_at date,
  -- The matching curated pick in the city guide, when there is one.
  place_id text,
  -- Name, type, tags and area in plain lower-case letters, kept by whoever writes the row.
  search_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city_slug, category, slug),
  constraint listings_verified_has_date check (status <> 'verified' or verified_at is not null),
  constraint listings_events_have_dates check (category <> 'events' or (event_months is not null and event_rule is not null))
);
create index listings_area_idx on public.listings (area_id);
create index listings_position_idx on public.listings using gist (position);
create index listings_tags_idx on public.listings using gin (tags);
create index listings_good_for_idx on public.listings using gin (good_for);
create index listings_event_months_idx on public.listings using gin (event_months) where category = 'events';
create index listings_place_idx on public.listings (place_id) where place_id is not null;
create index listings_search_idx on public.listings using gin (to_tsvector('simple', search_text));

-- Photographs, each with its license and credit. Only openly licensed files.
create table public.listing_photos (
  id bigint generated always as identity primary key,
  listing_id text not null references public.listings (id) on delete cascade,
  sort smallint not null default 0,
  source text not null check (source in ('commons')),
  path text not null,
  width integer not null,
  height integer not null,
  alt text not null,
  caption text not null,
  credit text not null,
  license text not null,
  source_url text not null,
  unique (listing_id, sort)
);

-- Walks and day routes. The path joins the stops in order; it shows the order, not the streets.
create table public.map_routes (
  id text primary key, -- "<city>/<slug>"
  city_slug text not null references public.cities (slug) on delete cascade,
  slug text not null,
  kind text not null check (kind in ('day', 'walk')),
  name text not null,
  summary text not null default '',
  path extensions.geometry(LineString, 4326) not null,
  km numeric(6, 2) not null,
  unique (city_slug, slug)
);

create table public.map_route_stops (
  route_id text not null references public.map_routes (id) on delete cascade,
  sort smallint not null,
  listing_id text not null references public.listings (id) on delete cascade,
  primary key (route_id, sort)
);
create index map_route_stops_listing_idx on public.map_route_stops (listing_id);

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger listings_set_updated_at before update on public.listings for each row execute function public.set_updated_at();

-- Anyone may read what the site shows. Nobody writes through the public API:
-- there are no insert, update or delete policies, so only the service role can.
alter table public.cities enable row level security;
alter table public.map_areas enable row level security;
alter table public.map_points enable row level security;
alter table public.map_routes enable row level security;
alter table public.map_route_stops enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;

create policy cities_read on public.cities for select to anon, authenticated using (true); -- pragma: allowlist secret
create policy map_areas_read on public.map_areas for select to anon, authenticated using (true); -- pragma: allowlist secret
create policy map_points_read on public.map_points for select to anon, authenticated using (true); -- pragma: allowlist secret
create policy map_routes_read on public.map_routes for select to anon, authenticated using (true); -- pragma: allowlist secret
create policy map_route_stops_read on public.map_route_stops for select to anon, authenticated using (true); -- pragma: allowlist secret
create policy listings_read on public.listings for select to anon, authenticated using (status <> 'hidden');
create policy listing_photos_read on public.listing_photos for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.status <> 'hidden'));

grant select on public.cities, public.map_areas, public.map_points, public.map_routes, public.map_route_stops, public.listings, public.listing_photos to anon, authenticated;

-- How the repository's calls map to SQL, for whoever writes the Postgres version:
--
--   list      select ... from listings
--             where city_slug = $1 and category = $2
--               and type = any($3) and area_id = any($4) and price_level = any($5)
--               and good_for @> $6 and event_months && $7
--               and to_tsvector('simple', search_text) @@ to_tsquery('simple', $8)
--             order by (pick = 'must') desc nulls last, (pick = 'worth') desc nulls last, name
--             limit 20 offset $9
--   facets    the same where clause without the facet's own filter, then
--             select type, count(*) ... group by type (and likewise for area_id and price_level)
--   near      select ..., position::extensions.geography <-> $1::extensions.geography as meters
--             from listings where city_slug = $2 order by position <-> $1 limit 6
--   areas     select id, name, extensions.st_asgeojson(shape) from map_areas where city_slug = $1
