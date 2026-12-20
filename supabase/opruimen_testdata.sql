-- RijRijp – testdata verwijderen (eenmalig, in Supabase → SQL Editor → Run).
-- De site kan zelf niets verwijderen (RLS geeft anon alleen select/insert), daarom via de SQL Editor.
-- Verwijdert alleen de testgebruikers; echte deelnemers (zoals 'bernard') blijven staan.
begin;
delete from public.antwoorden where student in ('boris de vries', 'anna jansen', 'testkees', 'testmila');
delete from public.examens    where student in ('boris de vries', 'anna jansen', 'testkees', 'testmila');
commit;

-- Controle: hoort alleen echte deelnemers met alleen een voornaam te tonen
select student, naam, count(*) from public.antwoorden group by 1, 2 order by 1;
select student, naam, score, tijd from public.examens order by tijd;
