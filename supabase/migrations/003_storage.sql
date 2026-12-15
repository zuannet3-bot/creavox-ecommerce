insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('creavox','creavox',true,5242880,array['image/webp']);
create function public.storage_manager() returns boolean language sql stable security definer set search_path='' as $$
select exists(select from public.profiles where id=auth.uid() and role='admin') $$;
revoke all on function public.storage_manager() from public;
grant execute on function public.storage_manager() to authenticated;
create policy upload_product on storage.objects for insert to authenticated with check(bucket_id='creavox' and public.storage_manager() and name like 'media/%.webp');
