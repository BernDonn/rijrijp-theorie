-- RijRijp – omzetten naar alleen voornamen (eenmalig, in Supabase → SQL Editor → Run).
-- De site zelf kan niets wijzigen of verwijderen (RLS staat voor anon alleen select/insert toe),
-- daarom gebeurt deze opschoning hier met de rechten van de SQL Editor.
begin;

-- 1. Testdata verwijderen (browsertest + live test van de voornamen-versie)
delete from public.antwoorden where student in ('boris de vries', 'anna jansen', 'testkees', 'testmila');
delete from public.examens    where student in ('boris de vries', 'anna jansen', 'testkees', 'testmila');

-- 2. Overige rijen met een achternaam omzetten naar alleen de voornaam
update public.antwoorden
   set student = lower(split_part(btrim(student), ' ', 1)),
       naam    = initcap(lower(split_part(btrim(student), ' ', 1)))
 where student ~ '\s' or naam ~ '\s';
update public.examens
   set student = lower(split_part(btrim(student), ' ', 1)),
       naam    = initcap(lower(split_part(btrim(student), ' ', 1)))
 where student ~ '\s' or naam ~ '\s';

-- 3. Voortaan alleen voornamen toestaan
alter table public.antwoorden drop constraint if exists antwoorden_alleen_voornaam;
alter table public.antwoorden add constraint antwoorden_alleen_voornaam
  check (student !~ '\s' and naam !~ '\s' and length(student) between 1 and 30);
alter table public.examens drop constraint if exists examens_alleen_voornaam;
alter table public.examens add constraint examens_alleen_voornaam
  check (student !~ '\s' and naam !~ '\s' and length(student) between 1 and 30);

-- 4. View: bij gelijke tijd (meerdere antwoorden in één batch) telt het laatst ingevoegde antwoord
create or replace view public.stand with (security_invoker = true) as
  select distinct on (student, vraag_id) student, naam, vraag_id, module, goed, tijd
  from public.antwoorden
  order by student, vraag_id, tijd desc, id desc;
grant select on public.stand to anon, authenticated;

commit;

-- Controle: hoort alleen voornamen te tonen
select student, naam, count(*) from public.antwoorden group by 1, 2 order by 1;
select student, naam, score, tijd from public.examens order by tijd;
