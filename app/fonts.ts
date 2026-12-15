import {
  Gaegu,
  Gamja_Flower,
  Gowun_Batang,
  Hi_Melody,
  Nanum_Gothic_Coding,
  Nanum_Pen_Script,
  Poor_Story,
} from "next/font/google";

// 한글 글꼴은 잘게 나뉘어 있어서 미리 받지 않고(preload: false), 화면에 쓰인 글자만 받는다.
const title = Gowun_Batang({ weight: "700", variable: "--font-title", preload: false });
const ui = Nanum_Gothic_Coding({ weight: ["400", "700"], variable: "--font-ui", preload: false });
const hand1 = Nanum_Pen_Script({ weight: "400", variable: "--font-hand-1", preload: false });
const hand2 = Gaegu({ weight: "700", variable: "--font-hand-2", preload: false });
const hand3 = Hi_Melody({ weight: "400", variable: "--font-hand-3", preload: false });
const hand4 = Gamja_Flower({ weight: "400", variable: "--font-hand-4", preload: false });
const hand5 = Poor_Story({ weight: "400", variable: "--font-hand-5", preload: false });

export const fontVariables = [title, ui, hand1, hand2, hand3, hand4, hand5]
  .map((font) => font.variable)
  .join(" ");
