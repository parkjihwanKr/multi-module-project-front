import type { ProductColorCode } from "./types";

export const productColors: Record<ProductColorCode, { label: string; swatch: string }> = {
  DEFAULT: { label: "색상 미사용", swatch: "" },
  BLACK: { label: "블랙", swatch: "#222222" },
  WHITE: { label: "화이트", swatch: "#ffffff" },
  GRAY: { label: "그레이", swatch: "#929292" },
  BEIGE: { label: "베이지", swatch: "#dfc9a8" },
  BROWN: { label: "브라운", swatch: "#815538" },
  NAVY: { label: "네이비", swatch: "#263653" },
  BLUE: { label: "블루", swatch: "#4287d5" },
  RED: { label: "레드", swatch: "#d94c4c" },
  PINK: { label: "핑크", swatch: "#eea6bd" },
  GREEN: { label: "그린", swatch: "#4d9461" },
  YELLOW: { label: "옐로우", swatch: "#f1cf48" },
  ORANGE: { label: "오렌지", swatch: "#ed963f" },
  PURPLE: { label: "퍼플", swatch: "#9968bc" },
};
