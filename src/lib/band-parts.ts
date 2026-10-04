export const BAND_PART_OPTIONS = [
  "ボーカル",
  "バッキングギター",
  "リードギター",
  "ベース",
  "ドラム",
  "キーボード",
] as const;

export type BandPartOption = (typeof BAND_PART_OPTIONS)[number];

const BAND_PART_DISPLAY_ORDER: readonly BandPartOption[] = [
  "バッキングギター",
  "リードギター",
  "ベース",
  "ドラム",
  "キーボード",
  "ボーカル",
];

const LEGACY_BAND_PART_OPTIONS = ["ギター"] as const;

export function isBandPartOption(value: string): value is BandPartOption {
  return BAND_PART_OPTIONS.some((option) => option === value);
}

function isLegacyBandPartOption(value: string) {
  return LEGACY_BAND_PART_OPTIONS.some((option) => option === value);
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
    other: parts
      .filter((part) => !isBandPartOption(part) && !isLegacyBandPartOption(part))
      .join("・"),
  };
}
