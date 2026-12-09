-- Einmal im Supabase SQL-Editor ausführen.
-- VORHER unten 'HIER-DEINE-PIN' durch eine eigene PIN ersetzen (mind. 8 Zeichen, z. B. ein Wort mit Zahlen).

-- Das ganze Turnier als ein JSON-Dokument. Alle dürfen lesen.
create table if not exists public.turnier (
  id int primary key default 1 check (id = 1),
  daten jsonb not null default '{}'
);
insert into public.turnier (id) values (1) on conflict do nothing;
alter table public.turnier enable row level security;
drop policy if exists "alle duerfen lesen" on public.turnier;
create policy "alle duerfen lesen" on public.turnier for select using (true);
grant select on public.turnier to anon, authenticated;
revoke insert, update, delete on public.turnier from anon, authenticated;

-- Admin-PIN: für niemanden direkt lesbar.
create table if not exists public.admin (pin text not null);
alter table public.admin enable row level security;
revoke all on public.admin from anon, authenticated;
delete from public.admin;
insert into public.admin (pin) values ('HIER-DEINE-PIN');

-- Schreiben nur mit richtiger PIN.
create or replace function public.speichern(p_pin text, p_daten jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from admin where pin = p_pin) then
    raise exception 'Falsche PIN';
  end if;
  update turnier set daten = p_daten where id = 1;
end $$;

create or replace function public.pin_pruefen(p_pin text) returns boolean
language sql security definer set search_path = public as $$
  select exists (select 1 from admin where pin = p_pin);
$$;

grant execute on function public.speichern(text, jsonb), public.pin_pruefen(text) to anon;
