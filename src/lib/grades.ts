export const GRADE_OPTIONS = [
  "1回生",
  "2回生",
  "3回生",
  "4回生",
  "5回生",
  "6回生",
  "7回生",
] as const;

export type GradeOption = (typeof GRADE_OPTIONS)[number];

export function isGradeOption(value: string): value is GradeOption {
  return GRADE_OPTIONS.some((grade) => grade === value);
}

export function normalizeGrade(value: string) {
  if (isGradeOption(value)) return value;
  const legacyGrade = value.match(/^大学?([1-7])年$/);
  return legacyGrade ? `${legacyGrade[1]}回生` : "";
}
