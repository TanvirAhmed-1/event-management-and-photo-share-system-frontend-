export function toDateKey(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toUtcDateKey(dateValue: Date | string | null | undefined): string {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export const DATE_STATUS_BADGE: Record<
  string,
  { label: string; variant: "destructive" | "warning" | "violet" | "success" }
> = {
  BLOCKED: { label: "Blocked / Closed", variant: "destructive" },
  VIP_RESERVED: { label: "VIP Reserved Hold", variant: "warning" },
  HOLIDAY: { label: "Holiday / Maintenance", variant: "violet" },
  OPEN_OVERRIDE: { label: "Open Capacity Override", variant: "success" },
};

export interface BlockFormState {
  status: string;
  maxEventsOverride: string;
  reason: string;
}

export interface AssignFormState {
  staffMemberId: string;
  position: string;
  shiftStart: string;
  shiftEnd: string;
  baseWage: string;
  bonusAmount: string;
  allowanceAmount: string;
  paidAmount: string;
  paymentMethod: string;
  notes: string;
}

export const INITIAL_BLOCK_FORM: BlockFormState = {
  status: "BLOCKED",
  maxEventsOverride: "",
  reason: "",
};

export const INITIAL_ASSIGN_FORM: AssignFormState = {
  staffMemberId: "",
  position: "",
  shiftStart: "04:00 PM",
  shiftEnd: "11:30 PM",
  baseWage: "",
  bonusAmount: "0",
  allowanceAmount: "500",
  paidAmount: "0",
  paymentMethod: "BKASH",
  notes: "",
};
