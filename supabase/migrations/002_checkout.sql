create function checkout(addr uuid,method uuid,request_key uuid,expected bigint,payment_mode text) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare
 u uuid:=viewer(); a addresses; m shipping_methods; cart uuid; oid uuid; r record;
 base bigint:=0; final bigint:=0; lines jsonb:='[]';
begin
 select id into cart from carts where user_id=u for update;
 select id into oid from orders where user_id=u and request_id=request_key;
 if found then return oid; end if;
 select * into strict a from addresses where id=addr and user_id=u;
 select * into strict m from shipping_methods where id=method and is_active;
 -- Urutan kunci deterministik. Semua baris dan reservasi berada dalam transaksi yang sama.
 for r in select p.id,p.name,p.price,p.effective,p.stock,p.is_active,p.category_active,i.quantity
 from cart_items i join catalog p on p.id=i.product_id where i.cart_id=cart and p.is_active and p.category_active order by p.id for update of p,i loop
 if not r.is_active or not r.category_active or r.stock<r.quantity then raise exception 'stock';end if;
 base:=base+r.price::bigint*r.quantity;
 final:=final+r.effective::bigint*r.quantity;
 update products set stock=stock-r.quantity where id=r.id and stock>=r.quantity;
 if not found then raise exception 'stock'; end if;
 lines:=lines||to_jsonb(r);
 end loop;
 if final=0 or final+m.cost<>expected or expected>9999999999 then raise exception 'changed'; end if;
 insert into orders(user_id,shipping_address,subtotal,discount,shipping_cost,total_amount,request_id)
 values(u,to_jsonb(a)-'user_id'-'id',base,base-final,m.cost,final+m.cost,request_key) returning id into oid;
 insert into order_items(order_id,product_id,product_name,quantity,price)
 select oid,id,name,quantity,effective from jsonb_to_recordset(lines) as x(id uuid,name text,quantity int,effective int);
 insert into stock_reservations(order_id,product_id,quantity) select oid,product_id,quantity from order_items where order_id=oid;
 insert into shipments(order_id,carrier) values(oid,m.name);
 insert into payments(order_id,mode,amount) values(oid,payment_mode,final+m.cost);
 delete from cart_items where cart_id=cart;
 return oid;
end $$;
revoke all on function checkout(uuid,uuid,uuid,bigint,text) from public,anon,authenticated;
grant execute on function checkout(uuid,uuid,uuid,bigint,text) to creavox_web;

-- Hanya untuk koneksi internal setelah verifikasi gateway atau DEMO.
create function settle(oid uuid,result text,ref text,method text) returns void
language plpgsql as $$
declare o orders; dest text;
begin
 select * into strict o from orders where id=oid for update;
 if result='pending' or result is null then return;end if;
 if o.status<>'pending_payment' then
   if o.status in ('expired','cancelled') and result='paid' then
     update payments set review=true,transaction_id=ref,payment_method=method where order_id=oid;
   end if;
   return;
 end if;
 dest:=case result when 'paid' then 'paid' when 'expired' then 'expired' else 'cancelled' end;
 if result='paid' then
 update stock_reservations set status='consumed' where order_id=oid and status='reserved';
 else
 with released as (update stock_reservations set status='released' where order_id=oid and status='reserved' returning product_id,quantity)
 update products p set stock=stock+r.quantity from released r where p.id=r.product_id;
 update shipments set status='cancelled' where order_id=oid;
 end if;
 update orders set status=dest where id=oid;
 update payments set status=result,transaction_id=ref,payment_method=method,paid_at=case when result='paid' then now() end where order_id=oid;
end $$;
revoke all on function settle(uuid,text,text,text) from public,anon,authenticated,creavox_web;
