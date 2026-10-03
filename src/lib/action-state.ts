export type ActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  data?: { bandId?: string; bandName?: string; inviteCode?: string; code?: string };
};

export const initialActionState: ActionState = { status: "idle" };
