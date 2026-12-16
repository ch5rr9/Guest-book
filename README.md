# 우리 반 한마디 노트

우리 반 친구들이 이름과 한마디를 남기고 함께 보는 노트예요. 글을 남기면 손글씨 쪽지가 되어 책에 붙어요.

![제목과 쓰기 칸 아래에, 저녁 언덕 풍경이 그려진 책이 펼쳐져 있고 알록달록한 쪽지 네 장이 붙어 있는 화면](docs/screenshot.png)

<sub>사진 속 이름과 글은 모두 지어낸 것이에요.</sub>

## 할 수 있는 것

- **한마디 남기기:** 이름은 20자, 한마디는 100자까지 쓸 수 있어요. 별명도 괜찮아요.
- **책장 넘겨 보기:** 새 글이 맨 앞에 와요. 저절로 넘어가고, 화살표를 누르거나 손가락으로 밀어도 돼요.
- **쪽지마다 다른 모습:** 색과 손글씨가 쪽지마다 달라요.
- **고치고 지우기:** 쪽지 아래의 "수정", "삭제" 버튼을 누르고 관리자 비밀번호(숫자 4자리)를 넣어요.

> **알아 두세요:** 로그인이 없어서 주소를 아는 사람은 **누구나 모든 글을 보고 새 글을 쓸 수 있어요.** 고치고 지우는 것은 관리자만 할 수 있고, 지운 글은 되돌릴 수 없어요. 전화번호 같은 개인 정보는 적지 마세요.

## 쓴 도구

| 도구 | 하는 일 |
|---|---|
| [Next.js](https://nextjs.org) (React, TypeScript) | 화면 만들기 |
| [Supabase](https://supabase.com) | 글 저장하기 |
| [Vercel](https://vercel.com) | 인터넷에 올리기 |

## 내 컴퓨터에서 실행하기

[Node.js](https://nodejs.org) 22.18 이상과 Supabase 계정이 필요해요.

### 1. 내려받고 설치하기

```bash
git clone https://github.com/ch5rr9/Guest-book.git
cd Guest-book
npm install
```

### 2. 글을 저장할 표 만들기

Supabase에서 새 프로젝트를 만들고, **SQL Editor**에서 아래 세 파일의 내용을 순서대로 붙여 넣어 실행해요.

1. [supabase/posts.sql](supabase/posts.sql): 표와 읽기, 쓰기 규칙
2. [supabase/posts-rules.sql](supabase/posts-rules.sql): 글자 수 규칙
3. [supabase/admin-pin.sql](supabase/admin-pin.sql): 관리자 비밀번호로만 고치고 지우게 하는 규칙

그다음 새 쿼리 창에서 `0000` 자리에 원하는 숫자 4자리를 넣어 실행하면 관리자 비밀번호가 정해져요. 비밀번호를 바꾸거나 잠긴 것을 풀 때도 똑같이 해요.

```sql
select private.set_admin_pin('0000');
```

비밀번호를 5번 틀리면 10분 동안 잠기고, 계속 틀리면 더 오래 잠겨요.

### 3. 주소와 키 넣기

맨 바깥 폴더에 `.env.local` 파일을 만들고, `=` 뒤에 내 Supabase 프로젝트의 값을 넣어요.

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

- 키는 공개용인 **publishable** 키만 써요. `secret`이나 `service_role` 키는 절대 넣지 마세요.
- `.env.local`은 깃에 올라가지 않게 해 두었어요.

### 4. 실행하기

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 열어요.

> 윈도우 PowerShell에서 "스크립트를 실행할 수 없으므로"라는 오류가 나면 `npm` 대신 `npm.cmd`라고 써요. 예: `npm.cmd run dev`

## 테스트

```bash
npm test
```

최신순 정렬, 글자 수 검사, 남기기, 고치기, 지우기, 관리자 비밀번호, 한국 시각, 쪽지 모양을 확인해요. 가짜 글만 쓰기 때문에 실제 글은 바뀌지 않아요.

## Vercel에 올리기

1. Vercel에서 이 저장소를 가져와요(Import).
2. **Environment Variables**에 위의 두 이름과 값을 넣고 배포해요.

값을 나중에 바꾸면 다시 배포해야 사이트에 반영돼요.

## 폴더 안내

| 위치 | 내용 |
|---|---|
| `app/` | 화면 |
| `lib/` | 글 읽고 쓰기, 순서 정하기, 글자 수 검사 |
| `test/` | 테스트 |
| `supabase/` | 표를 만드는 SQL |
| [SPEC.md](SPEC.md) | 무엇을 만드는지 적은 설계서 |
| [DESIGN.md](DESIGN.md) | 색, 글씨, 모양 규칙 |
| [PLAN.md](PLAN.md) | 만든 순서 |
