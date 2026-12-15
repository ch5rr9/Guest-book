const FONTS = 16;
const TILTS = 5;

// Daisy AI 히어로 카드의 색감(크림 액자 카드 + 딥 슬레이트 + 라임 + 하늘 + 라일락 + 버터 + 피치)을 반영한다.
const CARD_PALETTES = [
  { paper: "#C6F39A", ink: "#192B17", framed: true }, // 크림 액자 + 라임 민트 속지 ("Let it Flow" 느낌)
  { paper: "#212830", ink: "#F5F3EC", framed: false }, // 딥 슬레이트 + 크림 잉크
  { paper: "#F6F3EC", ink: "#1E1E1C", framed: false }, // 따뜻한 크림 종이
  { paper: "#BCE0FD", ink: "#15263E", framed: true }, // 크림 액자 + 하늘빛 속지
  { paper: "#DFC8FF", ink: "#281942", framed: false }, // 연보라 라일락
  { paper: "#FAD6BE", ink: "#3A1E11", framed: true }, // 크림 액자 + 살구 속지
  { paper: "#FDE78C", ink: "#2F240A", framed: false }, // 버터 옐로우
  { paper: "#FBCFE8", ink: "#3C162C", framed: true }, // 크림 액자 + 벚꽃 핑크 속지
  { paper: "#C7F2E2", ink: "#122E24", framed: false }, // 민트 미스트
  { paper: "#ECE6D8", ink: "#24211C", framed: false }, // 샌드 베이지
] as const;

// 카드 모서리에 겹쳐 붙는 스티커 색 (노랑, 라임, 연보라, 분홍, 하늘)
const STICKER_COLORS = [
  "#FCE055",
  "#C3F584",
  "#D4B4FF",
  "#F9B4ED",
  "#AED9FA",
] as const;

// 정해진 팔레트 이후 카드가 많아져도 서로 다른 색이 나오도록 황금각으로 계산한다.
const HUE_STEP = 137.508;
const FIRST_HUE = 92;
const LIGHTNESS = [0.89, 0.84, 0.92, 0.86];

export type NoteLook = {
  paper: string;
  ink: string;
  sticker: string;
  framed: boolean;
  font: number;
  // 글꼴 16종을 다 쓰면 기울인 글씨, 그다음에는 넓게 쓴 글씨로 바꿔 또 다르게 한다.
  variant: "plain" | "slant" | "wide";
  tilt: number;
};

function cardColorsFor(order: number): { paper: string; ink: string; framed: boolean } {
  if (order < CARD_PALETTES.length) {
    return CARD_PALETTES[order];
  }
  const extraOrder = order - CARD_PALETTES.length;
  const hue = (FIRST_HUE + extraOrder * HUE_STEP) % 360;
  const lightness = LIGHTNESS[Math.floor(extraOrder / 8) % LIGHTNESS.length];
  return {
    paper: `oklch(${lightness} 0.085 ${hue.toFixed(1)})`,
    ink: `oklch(0.24 0.07 ${((hue + 180) % 360).toFixed(1)})`,
    framed: extraOrder % 3 === 0,
  };
}

// 노트에 붙은 순서(가장 오래된 글이 0)로 카드의 색과 글씨를 정한다.
// 새 글이 와도 순서가 그대로라서, 이미 붙은 카드의 모습은 바뀌지 않는다.
export function noteLookFor(order: number): NoteLook {
  const { paper, ink, framed } = cardColorsFor(order);
  return {
    paper,
    ink,
    sticker: STICKER_COLORS[order % STICKER_COLORS.length],
    framed,
    font: (order % FONTS) + 1,
    variant: (["plain", "slant", "wide"] as const)[Math.floor(order / FONTS) % 3],
    tilt: (order % TILTS) + 1,
  };
}
