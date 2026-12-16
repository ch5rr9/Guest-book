-- posts 표를 처음 만들 때 한 번 실행한다. 이어서 posts-rules.sql과 admin-pin.sql도 실행한다.
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- 출입 규칙: 누구나 읽고 새 글을 쓸 수 있다. 고치기와 지우기는 admin-pin.sql에서 더한다
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon;

create policy "누구나 읽기" on public.posts for select to anon using (true);
create policy "누구나 쓰기" on public.posts for insert to anon with check (true);
