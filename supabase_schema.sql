-- OurDays Supabase Schema & RLS Policies
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query

create extension if not exists "pgcrypto";

-- 1. Tabel Couples (Ruang Pasangan)
create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  member_one uuid not null references auth.users(id) on delete cascade,
  member_two uuid references auth.users(id) on delete set null,
  nicknames jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Tabel Profiles (Data Akun & Kode Unik Pasangan)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  pairing_code text not null unique,
  couple_id uuid references public.couples(id) on delete set null,
  avatar_sticker text not null default 'cozy-cloud',
  created_at timestamptz not null default now()
);

-- 3. Tabel Moods (4 Indikator Perasaan Terkirim)
create table if not exists public.moods (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  date_key text not null,
  scores jsonb not null,
  sticker_id text not null,
  sent_at timestamptz not null default now()
);

-- 4. Tabel Needs (Lagi Butuh Apa?)
create table if not exists public.needs (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  date_key text not null,
  text text not null,
  read_by_recipient boolean not null default false,
  sent_at timestamptz not null default now()
);

-- 5. Tabel Letters (Surat Amplop Interaktif)
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  motif text not null default 'blue-gingham',
  stamp_sticker text not null default 'sunny-heart',
  sent_at timestamptz not null default now(),
  opened_at timestamptz,
  reply_sender_id uuid references auth.users(id) on delete set null,
  reply_text text,
  reply_sent_at timestamptz
);

-- Function: Generate kode unik OUR-XXXX
create or replace function public.generate_pairing_code()
returns text
language plpgsql
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := 'OUR-';
  i int;
begin
  for i in 1..4 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$;

-- Trigger: Otomatis buat profile saat user daftar (Email atau Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_code text;
  display_name text;
begin
  loop
    new_code := public.generate_pairing_code();
    exit when not exists (select 1 from public.profiles where pairing_code = new_code);
  end loop;

  display_name := coalesce(
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'full_name',
    split_part(new.email, '@', 1)
  );

  insert into public.profiles (id, email, name, pairing_code, avatar_sticker)
  values (
    new.id,
    new.email,
    display_name,
    new_code,
    case when (floor(random() * 2)::int = 0) then 'cozy-cloud' else 'sunny-heart' end
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.moods enable row level security;
alter table public.needs enable row level security;
alter table public.letters enable row level security;

-- Helper: Cek apakah user termasuk anggota couple_id
create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
security definer set search_path = public
as $$
  select exists (
    select 1 from public.couples
    where id = target_couple_id
      and (member_one = auth.uid() or member_two = auth.uid())
  );
$$;

-- Policies: Profiles
create policy "Users can view own profile or partner profile"
  on public.profiles for select
  using (
    id = auth.uid()
    or (couple_id is not null and public.is_couple_member(couple_id))
  );

create policy "Users can update own profile"
  on public.profiles for update
  using (id = auth.uid());

-- Policies: Couples
create policy "Members can view their couple"
  on public.couples for select
  using (member_one = auth.uid() or member_two = auth.uid());

create policy "Members can update their couple"
  on public.couples for update
  using (member_one = auth.uid() or member_two = auth.uid());

create policy "Authenticated users can create couple"
  on public.couples for insert
  with check (member_one = auth.uid());

-- Policies: Moods, Needs, Letters (hanya anggota couple)
create policy "Couple members manage moods"
  on public.moods for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

create policy "Couple members manage needs"
  on public.needs for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

create policy "Couple members manage letters"
  on public.letters for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

-- RPC Function untuk menyambungkan pasangan dengan kode unik secara aman
create or replace function public.pair_with_code(partner_code_input text)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  me_profile public.profiles%rowtype;
  target_profile public.profiles%rowtype;
  new_couple_id uuid;
begin
  select * into me_profile from public.profiles where id = auth.uid();
  if me_profile.id is null then
    return jsonb_build_object('ok', false, 'error', 'Profil tidak ditemukan.');
  end if;
  if me_profile.couple_id is not null then
    return jsonb_build_object('ok', false, 'error', 'Akunmu sudah terhubung dengan pasangan.');
  end if;

  select * into target_profile
  from public.profiles
  where upper(pairing_code) = upper(trim(partner_code_input));

  if target_profile.id is null then
    return jsonb_build_object('ok', false, 'error', 'Kode pasangan tidak ditemukan.');
  end if;
  if target_profile.id = me_profile.id then
    return jsonb_build_object('ok', false, 'error', 'Tidak bisa menyambungkan kode milik sendiri.');
  end if;
  if target_profile.couple_id is not null then
    return jsonb_build_object('ok', false, 'error', 'Akun pasangan tersebut sudah terhubung dengan akun lain.');
  end if;

  insert into public.couples (member_one, member_two, nicknames)
  values (
    me_profile.id,
    target_profile.id,
    jsonb_build_object(me_profile.id::text, me_profile.name, target_profile.id::text, target_profile.name)
  )
  returning id into new_couple_id;

  update public.profiles set couple_id = new_couple_id where id in (me_profile.id, target_profile.id);

  return jsonb_build_object('ok', true, 'couple_id', new_couple_id);
end;
$$;
