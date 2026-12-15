-- posts 표와 권한. Supabase의 SQL Editor에서 한 번 실행한다.
create table public.posts (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 20 and name ~ '\S'),
  message text not null check (char_length(message) <= 100 and message ~ '\S'),
  created_at timestamptz not null default now()
);

-- 출입 규칙: 누구나 읽기와 새 글 쓰기만 할 수 있다
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon;
grant insert (name, message) on public.posts to anon;

create policy "누구나 읽기" on public.posts for select to anon using (true);
create policy "누구나 쓰기" on public.posts for insert to anon with check (true);
