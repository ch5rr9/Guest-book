import {
  Black_And_White_Picture,
  Cute_Font,
  Dokdo,
  Dongle,
  East_Sea_Dokdo,
  Gaegu,
  Gamja_Flower,
  Gowun_Batang,
  Hi_Melody,
  Jua,
  Kirang_Haerang,
  Nanum_Brush_Script,
  Nanum_Gothic_Coding,
  Nanum_Pen_Script,
  Poor_Story,
  Single_Day,
  Stylish,
  Yeon_Sung,
} from "next/font/google";

// 한글 글꼴은 잘게 나뉘어 있어서 미리 받지 않고(preload: false), 화면에 쓰인 글자만 받는다.
const title = Gowun_Batang({ weight: "700", variable: "--font-title", preload: false });
const ui = Nanum_Gothic_Coding({ weight: ["400", "700"], variable: "--font-ui", preload: false });

// 카드 손글씨 16종. 옆 카드끼리 느낌이 많이 다르게 순서를 섞었다.
const hand1 = Nanum_Pen_Script({ weight: "400", variable: "--font-hand-1", preload: false });
const hand2 = Jua({ weight: "400", variable: "--font-hand-2", preload: false });
const hand3 = Hi_Melody({ weight: "400", variable: "--font-hand-3", preload: false });
const hand4 = East_Sea_Dokdo({ weight: "400", variable: "--font-hand-4", preload: false });
const hand5 = Poor_Story({ weight: "400", variable: "--font-hand-5", preload: false });
const hand6 = Kirang_Haerang({ weight: "400", variable: "--font-hand-6", preload: false });
const hand7 = Dongle({ weight: "400", variable: "--font-hand-7", preload: false });
const hand8 = Nanum_Brush_Script({ weight: "400", variable: "--font-hand-8", preload: false });
const hand9 = Single_Day({ weight: "400", variable: "--font-hand-9", preload: false });
const hand10 = Gaegu({ weight: "700", variable: "--font-hand-10", preload: false });
const hand11 = Yeon_Sung({ weight: "400", variable: "--font-hand-11", preload: false });
const hand12 = Cute_Font({ weight: "400", variable: "--font-hand-12", preload: false });
const hand13 = Stylish({ weight: "400", variable: "--font-hand-13", preload: false });
const hand14 = Gamja_Flower({ weight: "400", variable: "--font-hand-14", preload: false });
const hand15 = Black_And_White_Picture({
  weight: "400",
  variable: "--font-hand-15",
  preload: false,
});
const hand16 = Dokdo({ weight: "400", variable: "--font-hand-16", preload: false });

export const fontVariables = [
  title,
  ui,
  hand1,
  hand2,
  hand3,
  hand4,
  hand5,
  hand6,
  hand7,
  hand8,
  hand9,
  hand10,
  hand11,
  hand12,
  hand13,
  hand14,
  hand15,
  hand16,
]
  .map((font) => font.variable)
  .join(" ");
