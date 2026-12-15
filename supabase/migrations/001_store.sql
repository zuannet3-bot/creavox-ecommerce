-- Jalankan sebagai postgres. Hanya server Next.js yang dapat memakai peran ini.
create role creavox_web nologin;
grant creavox_web to postgres;
grant usage on schema public to creavox_web;
create table profiles (
 id uuid primary key references auth.users on delete cascade,
 full_name text not null, email text not null, phone text not null default '', avatar_url text,
 role text not null default 'customer' check(role in ('customer','admin')),
 created_at timestamptz default now(), updated_at timestamptz default now()
);
create function public.new_customer() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,email,full_name) values(new.id,new.email,coalesce(left(new.raw_user_meta_data->>'full_name',100),split_part(new.email,'@',1)))
 on conflict(id) do update set email=excluded.email;
 return new;
end $$;
create trigger customer_created after insert or update of email on auth.users for each row execute function public.new_customer();

create table categories(id uuid primary key default gen_random_uuid(), name text unique not null, slug text unique not null, description text default '', image text not null, position int default 0, is_active boolean default true);
create table products(
 id uuid primary key default gen_random_uuid(), category_id uuid not null references categories,
 name text not null, sku text unique not null, slug text unique not null, description text not null, specifications text not null,
 price int not null check(price>0), discount_price int check(discount_price>0 and discount_price<price),
 stock int not null check(stock>=0), weight int not null check(weight>0),
 is_featured boolean not null default false,is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz default now()
);
create index on products(category_id);
create index on products(created_at desc);
create table product_images(id uuid primary key default gen_random_uuid(),product_id uuid not null references products on delete cascade,url text not null,position int not null,unique(product_id,position));
create table promotions(id uuid primary key default gen_random_uuid(),name text not null,percent int not null check(percent between 1 and 95),starts_at timestamptz not null,ends_at timestamptz not null,is_active boolean default true,check(ends_at>starts_at));
create table promotion_products(id uuid primary key default gen_random_uuid(),promotion_id uuid references promotions on delete cascade,product_id uuid references products on delete cascade,unique(product_id,promotion_id));
create table banners(id uuid primary key default gen_random_uuid(), title text not null,subtitle text not null,image text not null,button text not null,href text not null,position int default 0,is_active boolean default true);
create table site_contents(id uuid primary key default gen_random_uuid(),headline text not null, subtitle text not null,cta text not null,hero_image text not null,announcement text not null,description text not null,about text not null,benefits text not null,footer text not null);
create table store_settings(id uuid primary key default gen_random_uuid(),name text not null,logo text not null,tagline text not null,email text not null,phone text not null,whatsapp text not null,address text not null,instagram text not null,tiktok text not null);
create table shipping_methods(id uuid primary key default gen_random_uuid(),name text unique not null,cost int not null check(cost>=0),is_active boolean default true);
create table addresses(id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles on delete cascade,recipient text not null,phone text not null,address text not null,is_primary boolean default false);
create unique index on addresses(user_id) where is_primary;
create index on addresses(user_id);
create table carts(id uuid primary key default gen_random_uuid(),user_id uuid unique not null references profiles on delete cascade);
create table cart_items(id uuid primary key default gen_random_uuid(),cart_id uuid not null references carts on delete cascade, product_id uuid not null references products on delete cascade,quantity int not null check(quantity between 1 and 99),unique(cart_id,product_id));
create table orders(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references profiles,order_number text unique not null default 'CV-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,16)),
 request_id uuid not null,unique(user_id,request_id),shipping_address jsonb not null,
 subtotal bigint not null,discount bigint not null,shipping_cost int not null,total_amount bigint not null check(total_amount>0 and total_amount=subtotal-discount+shipping_cost),
 status text not null default 'pending_payment' check(status in ('pending_payment','paid','processing','shipped','completed','expired','cancelled')),
 expires_at timestamptz not null default now()+interval '1 hour',created_at timestamptz not null default now(),updated_at timestamptz default now()
);
create index on orders(user_id,created_at desc);
create index on orders(status,expires_at);
create table order_items(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders,product_id uuid not null references products,product_name text not null,quantity int not null check(quantity>0),price int not null, subtotal bigint generated always as (quantity::bigint*price) stored,unique(order_id,product_id));
create table payments(id uuid primary key default gen_random_uuid(),order_id uuid unique not null references orders,mode text not null check(mode in ('demo','sandbox')),payment_method text,transaction_id text unique,amount bigint not null check(amount>0),status text not null default 'pending' check(status in ('pending','paid','failed','expired','cancelled')),paid_at timestamptz, snap_token text,review boolean default false,created_at timestamptz default now(),updated_at timestamptz default now());
create table shipments(id uuid primary key default gen_random_uuid(),order_id uuid unique not null references orders,carrier text not null,tracking text,status text default 'pending' check(status in ('pending','processing','shipped','completed','cancelled')));
create table stock_reservations(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders, product_id uuid not null references products,quantity int not null check(quantity>0), status text not null default 'reserved' check(status in ('reserved','released','consumed')), unique(order_id,product_id));

create function touch_row() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
create function viewer() returns uuid language sql stable as $$ select nullif(current_setting('creavox.viewer',true),'')::uuid $$;
create function is_manager() returns boolean language sql stable security definer set search_path='' as $$ select exists(select from public.profiles where id=public.viewer() and role='admin') $$;
revoke all on function is_manager() from public;
grant execute on function is_manager() to creavox_web;

do $$
declare t text;
begin
foreach t in array array['profiles','orders','products','payments'] loop
 execute format('create trigger updated before update on %I for each row execute function touch_row()',t);
end loop;
foreach t in array array['profiles','addresses','carts','cart_items','orders','order_items','payments','shipments','stock_reservations','products','categories','product_images','promotions','promotion_products','banners','site_contents','store_settings','shipping_methods'] loop
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from public,anon,authenticated',t);
 execute format('grant select on %I to creavox_web',t);
 execute format('create policy manager_read on %I for select to creavox_web using (is_manager())',t);
 if t in ('categories','products','promotions','promotion_products','product_images','banners','site_contents','store_settings','shipping_methods') then
 execute format('grant insert,update,delete on %I to creavox_web',t);
 execute format('create policy manager_write on %I for all to creavox_web using(is_manager()) with check(is_manager())',t);
 execute format('create policy shop on %I for select to creavox_web using (%s)',t,case when t in ('categories','products','promotions','banners','shipping_methods') then 'is_active' else 'true' end);
 elsif t in ('addresses','carts','cart_items') then
 execute format('grant insert,update,delete on %I to creavox_web',t);
 execute format('create policy own on %I for all to creavox_web using (%s)',t,case when t='cart_items' then 'exists(select from carts where id=cart_id and user_id=viewer())' else 'user_id=viewer()' end);
 elsif t in ('order_items','payments','shipments','stock_reservations') then
 execute format('create policy own on %I for select to creavox_web using (exists(select from orders where id=order_id and user_id=viewer()))',t);
 end if;
end loop;
end $$;
create policy own on orders for select to creavox_web using(user_id=viewer());
create policy own on profiles for all to creavox_web using(id=viewer()) with check(id=viewer());
grant update(full_name,phone) on profiles to creavox_web;
grant update(status) on orders to creavox_web;
grant update(status,tracking) on shipments to creavox_web;
create policy fulfillment on orders for update to creavox_web using(is_manager() and status in ('paid','processing','shipped')) with check(is_manager() and status in ('processing','shipped','completed'));
create policy dispatch on shipments for update to creavox_web using(is_manager());

-- Satu sumber perhitungan harga untuk katalog dan transaksi.
create view catalog with(security_invoker=true) as
select p.*, c.name category,c.slug category_slug,c.is_active category_active,
 array(select url from product_images where product_id=p.id order by position) images,
 least(p.price,p.discount_price,(select case when max(percent) is not null then greatest(1,floor(p.price::numeric*(100-max(percent))/100)::int) end from promotions m join promotion_products x on x.promotion_id=m.id where x.product_id=p.id and m.is_active and now()>=m.starts_at and now()<m.ends_at)) effective
from products p join categories c on c.id=p.category_id;
revoke all on catalog from anon,authenticated,public;
grant select on catalog to creavox_web;
