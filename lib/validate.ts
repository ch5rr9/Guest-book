export const MAX_NAME = 20;
export const MAX_MESSAGE = 100;

// 데이터 표와 같은 방법으로 글자를 센다(이모지 하나도 한 글자로).
const count = (text: string) => [...text].length;

export type FieldErrors = { name?: string; message?: string };

// 앞뒤 공백을 뺀 이름과 한마디를 검사해, 막는 이유를 칸마다 돌려준다.
export function validatePost(name: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  const nameLength = count(name.trim());
  const messageLength = count(message.trim());

  if (nameLength === 0) errors.name = "이름을 적어 주세요.";
  else if (nameLength > MAX_NAME)
    errors.name = `이름은 ${MAX_NAME}자까지 쓸 수 있어요. 지금 ${nameLength}자예요.`;

  if (messageLength === 0) errors.message = "한마디를 적어 주세요.";
  else if (messageLength > MAX_MESSAGE)
    errors.message = `한마디는 ${MAX_MESSAGE}자까지 쓸 수 있어요. 지금 ${messageLength}자예요.`;

  return errors;
}
