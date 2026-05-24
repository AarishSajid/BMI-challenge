create extension if not exists "pgcrypto";

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  height_cm numeric not null check (height_cm >= 120 and height_cm <= 250),
  starting_weight numeric not null check (starting_weight >= 30 and starting_weight <= 350),
  avatar_key text not null,
  edit_pin_hash text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists weigh_ins (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  week_key text not null,
  weight numeric not null check (weight >= 30 and weight <= 350),
  proof_image_path text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (participant_id, week_key)
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$ language plpgsql;

drop trigger if exists weigh_ins_set_updated_at on weigh_ins;

create trigger weigh_ins_set_updated_at
before update on weigh_ins
for each row
execute function set_updated_at();
