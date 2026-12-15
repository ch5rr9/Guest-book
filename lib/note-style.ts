const FONTS = 16;
const TILTS = 5;

// 색상환에서 이만큼씩 돌면 앞에 나온 색과 겹치지 않는다(황금각).
const HUE_STEP = 137.508;
const FIRST_HUE = 92;

// 여덟 장마다 밝기를 바꿔, 색상이 가까워져도 서로 달라 보이게 한다.
const LIGHTNESS = [0.88, 0.79, 0.93, 0.84];

export type NoteLook = {
  paper: string;
  ink: string;
  font: number;
  // 글꼴 16종을 다 쓰면 기울인 글씨, 그다음에는 넓게 쓴 글씨로 바꿔 또 다르게 한다.
  variant: "plain" | "slant" | "wide";
  tilt: number;
};

// 노트에 붙은 순서(가장 오래된 글이 0)로 카드의 색과 글씨를 정한다.
// 새 글이 와도 순서가 그대로라서, 이미 붙은 카드의 모습은 바뀌지 않는다.
export function noteLookFor(order: number): NoteLook {
  const hue = (FIRST_HUE + order * HUE_STEP) % 360;
  const lightness = LIGHTNESS[Math.floor(order / 8) % LIGHTNESS.length];
  return {
    paper: `oklch(${lightness} 0.11 ${hue.toFixed(1)})`,
    ink: `oklch(0.3 0.09 ${((hue + 180) % 360).toFixed(1)})`,
    font: (order % FONTS) + 1,
    variant: (["plain", "slant", "wide"] as const)[Math.floor(order / FONTS) % 3],
    tilt: (order % TILTS) + 1,
  };
}
