-- Run in Supabase SQL editor
create table if not exists profiles (user_id uuid primary key references auth.users on delete cascade, plan text not null default 'free', updated_at timestamptz default now());
create table if not exists purchases (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade default auth.uid(), store text not null, item text not null, amount numeric not null, carrier text not null, origin text not null, eta_days int not null default 7, created_at timestamptz default now());
create table if not exists claims (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade default auth.uid(), purchase_id uuid references purchases on delete set null, reason text not null, details text, created_at timestamptz default now());
create table if not exists progress (user_id uuid not null references auth.users on delete cascade default auth.uid(), lesson_id text not null, passed boolean not null default true, primary key (user_id, lesson_id));
alter table profiles enable row level security; alter table purchases enable row level security; alter table claims enable row level security; alter table progress enable row level security;
create policy "own profile" on profiles for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own purchases" on purchases for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own claims" on claims for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own progress" on progress for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
