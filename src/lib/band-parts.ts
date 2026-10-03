export const BAND_PART_OPTIONS = [
  "ボーカル",
  "ギター",
  "ベース",
  "ドラム",
  "キーボード",
] as const;

export type BandPartOption = (typeof BAND_PART_OPTIONS)[number];

const BAND_PART_DISPLAY_ORDER: readonly BandPartOption[] = [
  "ギター",
  "ベース",
  "ドラム",
  "キーボード",
  "ボーカル",
];

export function isBandPartOption(value: string): value is BandPartOption {
  return BAND_PART_OPTIONS.some((option) => option === value);
}

export function orderBandParts(values: string[]) {
  return BAND_PART_DISPLAY_ORDER.filter((option) => values.includes(option));
}

export function parseBandParts(value: string) {
  const parts = value === "未設定"
    ? []
    : value.split("・").map((part) => part.trim()).filter(Boolean);

  return {
    selected: BAND_PART_OPTIONS.filter((option) => parts.includes(option)),
    other: parts.filter((part) => !isBandPartOption(part)).join("・"),
  };
}
