import {
  Gaegu,
  Gamja_Flower,
  Hi_Melody,
  IBM_Plex_Sans_KR,
  Nanum_Pen_Script,
  Poor_Story,
} from "next/font/google";

// 한글 글꼴은 잘게 나뉘어 있어서 미리 받지 않고(preload: false), 화면에 쓰인 글자만 받는다.
const ui = IBM_Plex_Sans_KR({ weight: ["400", "500"], variable: "--font-ui", preload: false });
const hand1 = Nanum_Pen_Script({ weight: "400", variable: "--font-hand-1", preload: false });
const hand2 = Gaegu({ weight: "700", variable: "--font-hand-2", preload: false });
const hand3 = Hi_Melody({ weight: "400", variable: "--font-hand-3", preload: false });
const hand4 = Gamja_Flower({ weight: "400", variable: "--font-hand-4", preload: false });
const hand5 = Poor_Story({ weight: "400", variable: "--font-hand-5", preload: false });

export const fontVariables = [ui, hand1, hand2, hand3, hand4, hand5]
  .map((font) => font.variable)
  .join(" ");
