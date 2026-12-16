export const MAX_NAME = 20;
export const MAX_MESSAGE = 100;

// 공백이나 눈에 안 보이는 특수 글자가 아닌, 진짜 보이는 글자가 하나라도 있는지 본다.
// 같은 규칙이 supabase/posts-rules.sql에도 있다.
const VISIBLE = /[^\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u;

// 데이터 표와 같은 방법으로 글자를 센다(이모지 하나도 한 글자로).
const count = (text: string) => [...text].length;

export type FieldErrors = { name?: string; message?: string };

// 앞뒤 공백을 뺀 이름과 한마디를 검사해, 막는 이유를 칸마다 돌려준다.
export function validatePost(name: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  const nameOver = count(name.trim()) - MAX_NAME;
  const messageOver = count(message.trim()) - MAX_MESSAGE;

  // 숫자가 아주 크면 동그란 알림에서 넘치므로 짧게 말한다.
  if (!VISIBLE.test(name)) errors.name = "이름을 적어 주세요.";
  else if (nameOver > 99) errors.name = "이름이 너무 길어요.";
  else if (nameOver > 0) errors.name = `이름이 ${nameOver}자 넘쳤어요.`;

  if (!VISIBLE.test(message)) errors.message = "한마디를 적어 주세요.";
  else if (messageOver > 99) errors.message = "한마디가 너무 길어요.";
  else if (messageOver > 0) errors.message = `한마디가 ${messageOver}자 넘쳤어요.`;

  return errors;
}

export const PIN_LENGTH = 4;

// 관리자 비밀번호가 숫자 4자리인지 본다. 맞는 번호인지는 표가 검사한다.
export function validatePin(pin: string): string | undefined {
  return /^[0-9]{4}$/.test(pin) ? undefined : `숫자 ${PIN_LENGTH}자리를 적어 주세요.`;
}
