-- 관리자 비밀번호(숫자 4자리)를 알아야만 글을 고치고 지울 수 있게 한다.
-- SQL Editor에 전부 붙여 넣고 Run을 누른다. 여러 번 실행해도 괜찮고, 정해 둔 비밀번호는 그대로 남는다.
--
-- 비밀번호는 이 파일에 적지 않는다. 이 파일을 실행한 뒤, 새 쿼리 창에서 0000 자리에 원하는 숫자를 넣어 실행한다.
--   select private.set_admin_pin('0000');
-- 비밀번호를 바꾸거나, 잠긴 것을 바로 풀 때도 같은 방법으로 한다.
begin;

-- 비밀번호를 알아볼 수 없게 바꿔 주는 도구
create extension if not exists pgcrypto with schema extensions;

-- 브라우저에서는 들여다볼 수 없는 숨긴 자리
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 비밀번호 한 개만 담는 표. misses는 마지막으로 맞힌 뒤 틀린 횟수
create table if not exists private.admin_pin (
  only_one boolean primary key default true check (only_one),
  hash text not null,
  misses integer not null default 0,
  locked_until timestamptz
);
alter table private.admin_pin enable row level security;
revoke all on private.admin_pin from public, anon, authenticated;

-- 비밀번호를 정하거나 바꾼다. SQL Editor에서만 쓸 수 있다
create or replace function private.set_admin_pin(new_pin text) returns text
language plpgsql set search_path = '' as $$
begin
  if new_pin is null or new_pin !~ '^[0-9]{4}$' then
    raise exception '비밀번호는 숫자 4자리로 정해 주세요';
  end if;
  insert into private.admin_pin (hash)
  values (extensions.crypt(new_pin, extensions.gen_salt('bf')))
  on conflict (only_one) do update
    set hash = excluded.hash, misses = 0, locked_until = null;
  return '비밀번호를 정했어요';
end $$;

-- 비밀번호를 검사한다. 틀린 횟수가 지워지지 않도록, 틀려도 오류를 내지 않고 결과를 돌려준다
create or replace function private.pin_status(pin text) returns jsonb
language plpgsql set search_path = '' as $$
declare
  saved private.admin_pin;
begin
  -- 동시에 여러 번 찍어 봐도 한 번씩 차례로 센다
  select * into saved from private.admin_pin for update;
  if not found then
    return jsonb_build_object('status', 'unset');
  end if;

  if saved.locked_until is null or saved.locked_until <= clock_timestamp() then
    if pin ~ '^[0-9]{4}$' and extensions.crypt(pin, saved.hash) = saved.hash then
      update private.admin_pin set misses = 0, locked_until = null where only_one;
      return jsonb_build_object('status', 'ok');
    end if;

    saved.misses := saved.misses + 1;
    saved.locked_until := null;
    -- 5번 틀리면 10분, 그 뒤 5번마다 두 배씩, 가장 길게는 하루 잠근다
    if saved.misses % 5 = 0 then
      saved.locked_until := clock_timestamp()
        + least(10 * 2 ^ least(saved.misses / 5 - 1, 10), 1440) * interval '1 minute';
    end if;
    update private.admin_pin
      set misses = saved.misses, locked_until = saved.locked_until where only_one;
    if saved.locked_until is null then
      return jsonb_build_object('status', 'wrong', 'left', 5 - saved.misses % 5);
    end if;
  end if;

  return jsonb_build_object('status', 'locked', 'minutes',
    ceil(extract(epoch from saved.locked_until - clock_timestamp()) / 60)::integer);
end $$;

revoke all on function private.set_admin_pin(text), private.pin_status(text)
  from public, anon, authenticated;

-- 아래 세 개만 브라우저에서 부를 수 있다
create or replace function public.check_admin_pin(pin text) returns jsonb
language sql security definer set search_path = '' as $$
  select private.pin_status(pin);
$$;

create or replace function public.edit_post(pin text, post_id uuid, new_name text, new_message text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb := private.pin_status(pin);
  edited public.posts;
begin
  if result ->> 'status' <> 'ok' then
    return result;
  end if;
  update public.posts set name = new_name, message = new_message
    where id = post_id returning * into edited;
  if not found then
    return jsonb_build_object('status', 'gone');
  end if;
  return jsonb_build_object('status', 'ok', 'post', to_jsonb(edited));
end $$;

create or replace function public.delete_post(pin text, post_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  result jsonb := private.pin_status(pin);
begin
  if result ->> 'status' = 'ok' then
    delete from public.posts where id = post_id;
  end if;
  return result;
end $$;

revoke all on function public.check_admin_pin(text),
  public.edit_post(text, uuid, text, text), public.delete_post(text, uuid)
  from public, anon, authenticated;
grant execute on function public.check_admin_pin(text),
  public.edit_post(text, uuid, text, text), public.delete_post(text, uuid)
  to anon;

-- 비밀번호 없이 표를 바로 고치거나 지우는 길을 막는다
revoke update, delete on public.posts from public, anon, authenticated;
drop policy if exists "누구나 고치기" on public.posts;
drop policy if exists "누구나 지우기" on public.posts;

-- 새로 만든 함수를 바로 쓸 수 있게 알린다
notify pgrst, 'reload schema';
commit;

-- 아래 표에 "막힘", "막힘"이 보이면 성공이다. 마지막 칸은 비밀번호를 정했는지 알려 준다
select
  case when has_any_column_privilege('anon', 'public.posts', 'update')
    then '안 막힘' else '막힘' end as "바로 고치기",
  case when has_table_privilege('anon', 'public.posts', 'delete')
    then '안 막힘' else '막힘' end as "바로 지우기",
  case when exists (select from private.admin_pin)
    then '정함' else '아직' end as "비밀번호";
