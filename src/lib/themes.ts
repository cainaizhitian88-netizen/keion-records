export const THEME_OPTIONS = [
  { value: "pink", label: "ピンク", swatch: "#df79a4" },
  { value: "green", label: "グリーン", swatch: "#91c9a2" },
  { value: "orange", label: "オレンジ", swatch: "#eead7d" },
  { value: "purple", label: "パープル", swatch: "#b7a0d8" },
  { value: "blue", label: "ブルー", swatch: "#8dbdda" },
  { value: "gray", label: "グレー", swatch: "#aeb1bb" },
] as const;

export type ThemeColor = (typeof THEME_OPTIONS)[number]["value"];

export function isThemeColor(value: string): value is ThemeColor {
  return THEME_OPTIONS.some((option) => option.value === value);
}

export function normalizeThemeColor(value: string | null | undefined): ThemeColor {
  return value && isThemeColor(value) ? value : "pink";
}
