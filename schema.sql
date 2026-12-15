-- Wardrobe Dashboard v1 — run in Supabase SQL Editor
create extension if not exists pgcrypto;
create table if not exists public.wardrobe_items (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, category text not null, color text, brand text, size text, season text,
 price numeric default 0, wears integer default 0, notes text, photo text, created_at timestamptz default now()
);
create table if not exists public.wardrobe_outfits (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, occasion text, item_ids uuid[] default '{}', created_at timestamptz default now()
);
create table if not exists public.wardrobe_plans (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 date date not null, outfit_id uuid, created_at timestamptz default now()
);
create table if not exists public.wardrobe_wishlist (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, price numeric default 0, url text, created_at timestamptz default now()
);
alter table public.wardrobe_items enable row level security;
alter table public.wardrobe_outfits enable row level security;
alter table public.wardrobe_plans enable row level security;
alter table public.wardrobe_wishlist enable row level security;
create policy "Users manage own items" on public.wardrobe_items for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage own outfits" on public.wardrobe_outfits for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage own plans" on public.wardrobe_plans for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "Users manage own wishlist" on public.wardrobe_wishlist for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
-- Create a PUBLIC bucket named wardrobe-photos in Storage before running these policies.
insert into storage.buckets (id,name,public) values ('wardrobe-photos','wardrobe-photos',true) on conflict (id) do nothing;
create policy "Users upload own wardrobe photos" on storage.objects for insert to authenticated with check (bucket_id='wardrobe-photos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users update own wardrobe photos" on storage.objects for update to authenticated using (bucket_id='wardrobe-photos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Public read wardrobe photos" on storage.objects for select to public using (bucket_id='wardrobe-photos');
create policy "Users delete own wardrobe photos" on storage.objects for delete to authenticated using (bucket_id='wardrobe-photos' and (storage.foldername(name))[1]=auth.uid()::text);

-- Let signed-in users reach the tables (Row Level Security above still limits them to their own rows).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.wardrobe_items, public.wardrobe_outfits, public.wardrobe_plans, public.wardrobe_wishlist to authenticated;
