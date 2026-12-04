create extension if not exists pgcrypto;

create or replace function public.is_awn_manager()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'manager', false);
$$;

create table if not exists public.books (
  id text primary key,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  category text not null check (char_length(btrim(category)) between 1 and 80),
  level text not null default '' check (char_length(level) <= 60),
  subject text not null default '' check (char_length(subject) <= 90),
  description text not null default '' check (char_length(description) <= 200),
  price numeric(12, 2) check (price is null or price >= 0),
  stock integer check (stock is null or stock >= 0),
  image_url text not null default '' check (char_length(image_url) <= 2048),
  color text not null default '#4169e1' check (color ~ '^#[[:xdigit:]]{6}$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.books enable row level security;

drop policy if exists "Anyone can view books" on public.books;
create policy "Anyone can view books"
  on public.books for select
  to anon, authenticated
  using (true);

drop policy if exists "Managers can add books" on public.books;
create policy "Managers can add books"
  on public.books for insert
  to authenticated
  with check (public.is_awn_manager());

drop policy if exists "Managers can edit books" on public.books;
create policy "Managers can edit books"
  on public.books for update
  to authenticated
  using (public.is_awn_manager())
  with check (public.is_awn_manager());

drop policy if exists "Managers can remove books" on public.books;
create policy "Managers can remove books"
  on public.books for delete
  to authenticated
  using (public.is_awn_manager());

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

create table if not exists public.store_settings (
  id text primary key default 'main' check (id = 'main'),
  company_name text not null default 'AWN Multitrade' check (char_length(btrim(company_name)) between 1 and 50),
  whatsapp_phone text not null default '' check (char_length(whatsapp_phone) <= 16 and whatsapp_phone !~ '[^0-9]'),
  logo_url text not null default '' check (char_length(logo_url) <= 2048),
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

drop policy if exists "Anyone can view store identity" on public.store_settings;
create policy "Anyone can view store identity"
  on public.store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Managers can add store identity" on public.store_settings;
create policy "Managers can add store identity"
  on public.store_settings for insert
  to authenticated
  with check (public.is_awn_manager());

drop policy if exists "Managers can edit store identity" on public.store_settings;
create policy "Managers can edit store identity"
  on public.store_settings for update
  to authenticated
  using (public.is_awn_manager())
  with check (public.is_awn_manager());

insert into public.store_settings (id, company_name, whatsapp_phone)
values ('main', 'AWN Multitrade', '260955831471')
on conflict (id) do nothing;

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

create table if not exists public.order_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null check (char_length(btrim(customer_name)) between 1 and 100),
  customer_phone text not null check (char_length(customer_phone) between 7 and 24),
  customer_note text not null default '' check (char_length(customer_note) <= 500),
  items jsonb not null check (
    case
      when jsonb_typeof(items) = 'array' then jsonb_array_length(items) between 1 and 30
      else false
    end
  ),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  has_unpriced_books boolean not null default false
);

alter table public.order_enquiries enable row level security;

drop policy if exists "Guests can submit enquiries" on public.order_enquiries;
create policy "Guests can submit enquiries"
  on public.order_enquiries for insert
  to anon, authenticated
  with check (
    char_length(btrim(customer_name)) between 1 and 100
    and char_length(customer_phone) between 7 and 24
    and customer_phone ~ '^[0-9+() .-]+$'
    and char_length(customer_note) <= 500
    and case
      when jsonb_typeof(items) = 'array' then jsonb_array_length(items) between 1 and 30
      else false
    end
    and subtotal >= 0
  );

drop policy if exists "Managers can view enquiries" on public.order_enquiries;
create policy "Managers can view enquiries"
  on public.order_enquiries for select
  to authenticated
  using (public.is_awn_manager());

drop policy if exists "Managers can remove enquiries" on public.order_enquiries;
create policy "Managers can remove enquiries"
  on public.order_enquiries for delete
  to authenticated
  using (public.is_awn_manager());

create or replace function public.prepare_order_enquiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item jsonb;
  book public.books%rowtype;
  quantity_value integer;
  total numeric(12, 2) := 0;
  contains_unpriced boolean := false;
  checked_items jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(new.items) is distinct from 'array' then
    raise exception 'An enquiry must contain between 1 and 30 book lines.';
  end if;
  if jsonb_array_length(new.items) < 1 or jsonb_array_length(new.items) > 30 then
    raise exception 'An enquiry must contain between 1 and 30 book lines.';
  end if;

  for item in select value from jsonb_array_elements(new.items)
  loop
    if jsonb_typeof(item) <> 'object'
       or item ->> 'id' is null
       or char_length(item ->> 'id') > 160
       or coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]{0,2}$' then
      raise exception 'An enquiry contains an invalid book or quantity.';
    end if;

    quantity_value := (item ->> 'quantity')::integer;
    select * into book from public.books where id = item ->> 'id';
    if not found then
      raise exception 'A selected book is no longer available.';
    end if;
    if book.stock is not null and quantity_value > book.stock then
      raise exception 'A selected book has fewer copies available than requested.';
    end if;

    if book.price is null then
      contains_unpriced := true;
    else
      total := total + (book.price * quantity_value);
    end if;
    checked_items := checked_items || jsonb_build_array(jsonb_build_object(
      'id', book.id,
      'title', book.title,
      'category', book.category,
      'level', book.level,
      'quantity', quantity_value,
      'unit_price', book.price
    ));
  end loop;

  new.items := checked_items;
  new.subtotal := total;
  new.has_unpriced_books := contains_unpriced;
  return new;
end;
$$;

drop trigger if exists order_enquiries_prepare on public.order_enquiries;
create trigger order_enquiries_prepare
  before insert on public.order_enquiries
  for each row execute function public.prepare_order_enquiry();

revoke all on public.books, public.store_settings, public.order_enquiries from public;
grant select on public.books, public.store_settings to anon, authenticated;
grant insert, update, delete on public.books to authenticated;
grant insert, update on public.store_settings to authenticated;
grant insert on public.order_enquiries to anon, authenticated;
grant select on public.order_enquiries to authenticated;
grant delete on public.order_enquiries to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'awn-assets',
  'awn-assets',
  true,
  12582912,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view AWN images" on storage.objects;
create policy "Anyone can view AWN images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'awn-assets');

drop policy if exists "Managers can upload AWN images" on storage.objects;
create policy "Managers can upload AWN images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'awn-assets' and public.is_awn_manager());

drop policy if exists "Managers can update AWN images" on storage.objects;
create policy "Managers can update AWN images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'awn-assets' and public.is_awn_manager())
  with check (bucket_id = 'awn-assets' and public.is_awn_manager());

drop policy if exists "Managers can remove AWN images" on storage.objects;
create policy "Managers can remove AWN images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'awn-assets' and public.is_awn_manager());
