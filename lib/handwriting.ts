// 이름을 늘 같은 숫자로 바꾼다. 그래서 같은 이름은 언제나 같은 손글씨가 된다.
function hashName(name: string): number {
  let hash = 2166136261;
  for (const char of name.trim().normalize("NFC")) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  }
  return hash;
}

// 글꼴 5종 × 잉크색 5종 = 25가지. 각각 토큰 번호(1~5)로 돌려준다.
export function handwritingFor(name: string): { font: number; ink: number } {
  const hash = hashName(name);
  return { font: (hash % 5) + 1, ink: (Math.floor(hash / 5) % 5) + 1 };
}
