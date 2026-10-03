import { isBandPartOption, orderBandParts } from "@/lib/band-parts";
import { formValue } from "@/features/shared/action-helpers";

export function selectedBandPart(formData: FormData) {
  const selected = formData
    .getAll("parts")
    .map((part) => String(part).trim())
    .filter(isBandPartOption);
  const uniqueParts: string[] = orderBandParts(selected);
  const includeOther = formValue(formData, "includeOther") === "true";
  const otherPart = formValue(formData, "otherPart");

  if (includeOther && !otherPart) {
    return { error: "その他のパートを入力してください。", instrument: "" };
  }
  if (otherPart.length > 40) {
    return { error: "その他のパートは40文字以内で入力してください。", instrument: "" };
  }
  if (includeOther && !uniqueParts.includes(otherPart)) {
    uniqueParts.push(otherPart);
  }

  const instrument = uniqueParts.join("・");
  if (!instrument) return { error: "パートを1つ以上選んでください。", instrument: "" };
  if (instrument.length > 80) return { error: "パートは合計80文字以内で入力してください。", instrument: "" };
  return { error: "", instrument };
}
