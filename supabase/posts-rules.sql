-- 이미 만든 posts 표에 빠진 규칙을 더한다. SQL Editor에서 한 번 실행한다.
-- 하나라도 실패하면 전부 취소된다.
begin;

-- 빈 글, 공백만 쓴 글, 긴 글을 거절한다
alter table public.posts
  alter column name set not null,
  alter column message set not null,
  add constraint posts_name_rule check (char_length(name) <= 20 and name ~ '\S'),
  add constraint posts_message_rule check (char_length(message) <= 100 and message ~ '\S');

-- 번호와 시각은 보내지 못하게 하고, 이름과 한마디만 받는다
revoke insert on public.posts from anon, authenticated;
grant insert (name, message) on public.posts to anon;

commit;
