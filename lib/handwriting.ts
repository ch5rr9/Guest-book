// 글자를 늘 같은 숫자로 바꾼다. 그래서 같은 글자에서는 언제나 같은 모양이 나온다.
function hashText(text: string): number {
  let hash = 2166136261;
  for (const char of text.trim().normalize("NFC")) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  }
  return hash;
}

// 글꼴 5종 × 잉크색 5종 = 25가지. 각각 토큰 번호(1~5)로 돌려준다.
export function handwritingFor(name: string): { font: number; ink: number } {
  const hash = hashText(name);
  return { font: (hash % 5) + 1, ink: (Math.floor(hash / 5) % 5) + 1 };
}

// 글 번호로 쪽지 색과 기울기의 토큰 번호(1~5)를 정한다.
export function noteTurnFor(id: string): number {
  return (hashText(id) % 5) + 1;
}
