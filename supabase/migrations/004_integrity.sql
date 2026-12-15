-- Lapisan kedua setelah pemeriksaan transisi pada Route Handler.
create function valid_fulfillment() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if new.status=old.status then return new; end if;
 if old.status='pending_payment' and new.status in ('paid','cancelled','expired') and current_user<>'creavox_web' then return new; end if;
 if (old.status,new.status) in (('paid','processing'),('processing','shipped'),('shipped','completed'))
 and exists(select from payments where order_id=old.id and status='paid') then return new; end if;
 raise exception 'invalid transition';
end $$;
create trigger valid_fulfillment before update of status on orders for each row execute function valid_fulfillment();

create table auth_limits(
 subject text primary key, since timestamptz not null default now(), attempts int not null default 1
);
alter table auth_limits enable row level security;
revoke all on auth_limits from public,anon,authenticated,creavox_web;
