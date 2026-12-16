-- posts 표에 빠진 규칙을 더한다. SQL Editor에 전부 붙여 넣고 Run을 누른다.
-- 여러 번 실행해도 괜찮고, 하나라도 실패하면 전부 취소된다.
begin;

-- 빈 글, 긴 글, 눈에 안 보이는 글자만 쓴 글을 거절한다
alter table public.posts
  alter column name set not null,
  alter column message set not null,
  drop constraint if exists posts_name_rule,
  drop constraint if exists posts_message_rule,
  add constraint posts_name_rule check (
    char_length(name) <= 20
    and name ~ '[^\s\u0001-\u0020\u007f-\u00a0\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u2000-\u200f\u2028-\u202f\u205f-\u206f\u2800\u3000\u3164\ufe00-\ufe0f\ufeff\uffa0]'
  ),
  add constraint posts_message_rule check (
    char_length(message) <= 100
    and message ~ '[^\s\u0001-\u0020\u007f-\u00a0\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180b-\u180f\u2000-\u200f\u2028-\u202f\u205f-\u206f\u2800\u3000\u3164\ufe00-\ufe0f\ufeff\uffa0]'
  );

-- 시각은 보내지 못하게 한다. 번호는 같은 글이 두 번 저장되지 않게 막는 데 쓴다
revoke insert, update, delete on public.posts from public, anon, authenticated;
grant insert (id, name, message) on public.posts to anon;

-- 모든 글을 누구나 이름과 한마디를 고치고, 지울 수 있다
grant update (name, message), delete on public.posts to anon;
drop policy if exists "누구나 고치기" on public.posts;
drop policy if exists "누구나 지우기" on public.posts;
create policy "누구나 고치기" on public.posts for update to anon using (true) with check (true);
create policy "누구나 지우기" on public.posts for delete to anon using (true);

commit;

-- 아래 표에 "규칙 2개", "막힘", "됨"이 보이면 성공이다
select
  '규칙 ' || count(*) || '개' as "글자 규칙",
  case when has_column_privilege('anon', 'public.posts', 'created_at', 'insert')
    then '안 막힘' else '막힘' end as "시각 꾸미기",
  case when has_table_privilege('anon', 'public.posts', 'delete')
    then '됨' else '안 됨' end as "수정, 삭제"
from pg_constraint
where conrelid = 'public.posts'::regclass
  and conname in ('posts_name_rule', 'posts_message_rule');
