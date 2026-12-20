-- RijRijp – centrale opslag van scores per student (Supabase / Postgres)
-- Plak dit in Supabase → SQL Editor → Run.
-- Let op: bewust zonder login/beveiliging (iedereen met de site kan lezen en schrijven).

create table if not exists public.antwoorden (
  id         bigint generated always as identity primary key,
  student    text not null,            -- voornaam in kleine letters (student-id)
  naam       text not null,            -- voornaam met hoofdletter (weergave)
  vraag_id   text not null,
  module     text,
  goed       boolean not null,
  modus      text not null default 'oefen',   -- 'oefen' of 'examen'
  tijd       timestamptz not null default now()
);
create index if not exists antwoorden_student_idx on public.antwoorden (student, vraag_id, tijd desc);

create table if not exists public.examens (
  id         bigint generated always as identity primary key,
  student    text not null,
  naam       text not null,
  score      int not null,
  totaal     int not null default 50,
  geslaagd   boolean not null,
  duur_sec   int,
  per_module jsonb,
  tijd       timestamptz not null default now()
);
create index if not exists examens_student_idx on public.examens (student, tijd desc);

-- Alleen voornamen: geen spaties in student/naam (zie migratie_voornamen.sql voor bestaande projecten)
alter table public.antwoorden drop constraint if exists antwoorden_alleen_voornaam;
alter table public.antwoorden add constraint antwoorden_alleen_voornaam
  check (student !~ '\s' and naam !~ '\s' and length(student) between 1 and 30);
alter table public.examens drop constraint if exists examens_alleen_voornaam;
alter table public.examens add constraint examens_alleen_voornaam
  check (student !~ '\s' and naam !~ '\s' and length(student) between 1 and 30);

-- Laatste antwoord per student per vraag (= "beheerst" als goed)
create or replace view public.stand with (security_invoker = true) as
  select distinct on (student, vraag_id) student, naam, vraag_id, module, goed, tijd
  from public.antwoorden
  order by student, vraag_id, tijd desc, id desc;

alter table public.antwoorden enable row level security;
alter table public.examens    enable row level security;

drop policy if exists "iedereen leest antwoorden"   on public.antwoorden;
drop policy if exists "iedereen schrijft antwoorden" on public.antwoorden;
drop policy if exists "iedereen leest examens"      on public.examens;
drop policy if exists "iedereen schrijft examens"   on public.examens;
create policy "iedereen leest antwoorden"   on public.antwoorden for select to anon, authenticated using (true);
create policy "iedereen schrijft antwoorden" on public.antwoorden for insert to anon, authenticated with check (true);
create policy "iedereen leest examens"      on public.examens    for select to anon, authenticated using (true);
create policy "iedereen schrijft examens"   on public.examens    for insert to anon, authenticated with check (true);

grant select, insert on public.antwoorden, public.examens to anon, authenticated;
grant select on public.stand to anon, authenticated;
