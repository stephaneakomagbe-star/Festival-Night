create extension if not exists pgcrypto;
create table events(id uuid primary key default gen_random_uuid(),name text not null,logo_url text,cover_image_url text,description text,event_date date,event_time text,location text,contact_information text,registration_enabled boolean not null default true,created_at timestamptz default now(),updated_at timestamptz default now());
create table ticket_types(id uuid primary key default gen_random_uuid(),event_id uuid not null references events on delete cascade,name text not null,description text,price integer not null check(price>=0),quantity_available integer,active boolean not null default true,created_at timestamptz default now());
create table payment_methods(id uuid primary key default gen_random_uuid(),operator text not null,number text not null,beneficiary text not null,instructions text,active boolean not null default true);
create table participants(id uuid primary key default gen_random_uuid(),first_name text not null,last_name text not null,phone text not null,email text not null,created_at timestamptz default now());
create table registrations(id uuid primary key default gen_random_uuid(),participant_id uuid not null references participants,ticket_type_id uuid not null references ticket_types,event_id uuid not null references events,registration_reference text not null unique default upper(encode(gen_random_bytes(5),'hex')),payment_status text not null default 'awaiting' check(payment_status in('awaiting','pending','confirmed','rejected')),ticket_status text not null default 'none',created_at timestamptz default now());
create table administrators(id uuid primary key default gen_random_uuid(),auth_user_id uuid not null unique references auth.users on delete cascade,role text not null default 'admin',active boolean not null default true,created_at timestamptz default now());
create table payments(id uuid primary key default gen_random_uuid(),registration_id uuid not null unique references registrations,operator text not null,declared_amount integer not null,transaction_reference text not null unique,receipt_path text not null,payment_status text not null default 'pending' check(payment_status in('pending','confirmed','rejected')),rejection_reason text,verified_by uuid references administrators,verified_at timestamptz,created_at timestamptz default now());
create table tickets(id uuid primary key default gen_random_uuid(),registration_id uuid not null unique references registrations,unique_ticket_code text not null unique,qr_token text not null unique default encode(gen_random_bytes(24),'hex'),status text not null default 'valid' check(status in('valid','used','cancelled')),generated_at timestamptz default now(),used_at timestamptz);
create table scan_logs(id uuid primary key default gen_random_uuid(),ticket_id uuid references tickets,administrator_id uuid references administrators,result text not null,scanned_at timestamptz default now());
create table activity_logs(id uuid primary key default gen_random_uuid(),administrator_id uuid references administrators,action text not null,details jsonb,created_at timestamptz default now());
create index on registrations(payment_status);create index on payments(payment_status);

-- Fonctions atomiques, appelées uniquement par le serveur (service role)
create function confirm_payment(p_payment uuid,p_admin uuid) returns text language plpgsql security definer set search_path=public as $$
declare r uuid;begin
update payments set payment_status='confirmed',verified_by=p_admin,verified_at=now() where id=p_payment and payment_status='pending' returning registration_id into r;
if r is null then return 'invalid';end if;
update registrations set payment_status='confirmed',ticket_status='valid' where id=r;
insert into tickets(registration_id,unique_ticket_code) values(r,'TK-'||upper(encode(gen_random_bytes(4),'hex'))) on conflict do nothing;
insert into activity_logs(administrator_id,action,details) values(p_admin,'confirm_payment',jsonb_build_object('payment',p_payment));
return 'ok';end $$;
create function reject_payment(p_payment uuid,p_admin uuid,p_reason text) returns text language plpgsql security definer set search_path=public as $$
declare r uuid;begin
update payments set payment_status='rejected',rejection_reason=p_reason,verified_by=p_admin,verified_at=now() where id=p_payment and payment_status='pending' returning registration_id into r;
if r is null then return 'invalid';end if;
update registrations set payment_status='rejected',ticket_status='none' where id=r;
insert into activity_logs(administrator_id,action,details) values(p_admin,'reject_payment',jsonb_build_object('payment',p_payment,'reason',p_reason));
return 'ok';end $$;
create function scan_ticket(p_token text,p_admin uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare t tickets%rowtype;nm text;cat text;begin
update tickets set status='used',used_at=now() where qr_token=p_token and status='valid' returning * into t;
if found then
 select pa.first_name||' '||pa.last_name,tt.name into nm,cat from registrations r join participants pa on pa.id=r.participant_id join ticket_types tt on tt.id=r.ticket_type_id where r.id=t.registration_id;
 insert into scan_logs(ticket_id,administrator_id,result) values(t.id,p_admin,'ok');
 return jsonb_build_object('result','ok','name',nm,'category',cat);end if;
select * into t from tickets where qr_token=p_token;
if not found then insert into scan_logs(administrator_id,result) values(p_admin,'invalid');return jsonb_build_object('result','invalid');end if;
insert into scan_logs(ticket_id,administrator_id,result) values(t.id,p_admin,case when t.status='used' then 'already_used' else 'denied' end);
if t.status='used' then return jsonb_build_object('result','already_used','used_at',t.used_at);end if;
return jsonb_build_object('result','denied');end $$;
revoke execute on function confirm_payment,reject_payment,scan_ticket from public,anon,authenticated;

-- RLS : tout est fermé au public. Seuls les contenus publics sont lisibles.
create function is_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from administrators where auth_user_id=auth.uid() and active)$$;
do $$ declare t text;begin
foreach t in array array['events','ticket_types','payment_methods','participants','registrations','administrators','payments','tickets','scan_logs','activity_logs'] loop
 execute format('alter table %I enable row level security',t);
 execute format('create policy admin_read on %I for select to authenticated using(is_admin())',t);
end loop;end $$;
create policy public_events on events for select to anon,authenticated using(true);
create policy public_types on ticket_types for select to anon,authenticated using(active);
-- Les modifications passent par le serveur (service role) ; aucune policy d'écriture publique.

-- Bucket privé pour les reçus
insert into storage.buckets(id,name,public) values('receipts','receipts',false) on conflict do nothing;

-- Données à compléter (aucune valeur inventée)
insert into events(name,description,location,contact_information) values('À définir','À définir','À définir','À définir');
-- Puis dans Table Editor : ticket_types (nom, prix) et payment_methods (opérateur, numéro, bénéficiaire).
-- Admin : créer l'utilisateur dans Authentication > Users, puis :
-- insert into administrators(auth_user_id) values('<uuid-de-l-utilisateur>');
