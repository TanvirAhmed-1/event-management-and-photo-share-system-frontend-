import toast from "react-hot-toast";

export const DEPARTMENTS = [
  "Media",
  "Decoration",
  "Catering",
  "Lighting & AV",
  "Operations",
  "Hospitality",
];

export const EXPENSE_CATEGORIES = [
  { value: "CATERING_RAW", label: "Catering & Kitchen Raw Materials" },
  { value: "DECORATION_PROPS", label: "Flowers, Stage & Decor Props" },
  { value: "VENUE", label: "Venue Rent / Convention Charges" },
  { value: "EQUIPMENT_RENTAL", label: "Camera, Drone & Gear Rental" },
  { value: "LIGHTING_AV", label: "DMX Lighting, LED & Sound" },
  { value: "TRANSPORT", label: "Transport, Pickup Van & Fuel" },
  { value: "MARKETING", label: "Marketing & Printing" },
  { value: "OTHER", label: "Miscellaneous Operational Expense" },
];

export interface AccountingSummary {
  totalEvents: number;
  grossRevenue: number;
  totalStaffWages: number;
  totalStaffBenefits: number;
  totalStaffCost: number;
  totalStaffPaid: number;
  totalStaffDue: number;
  totalOperationalExpenses: number;
  totalCost: number;
  netProfit: number;
  overallMarginPct: number;
}

export const EMPTY_SUMMARY: AccountingSummary = {
  totalEvents: 0,
  grossRevenue: 0,
  totalStaffWages: 0,
  totalStaffBenefits: 0,
  totalStaffCost: 0,
  totalStaffPaid: 0,
  totalStaffDue: 0,
  totalOperationalExpenses: 0,
  totalCost: 0,
  netProfit: 0,
  overallMarginPct: 0,
};

export interface CrewFormState {
  staffMemberId: string;
  position: string;
  baseWage: string;
  bonusAmount: string;
  allowanceAmount: string;
  paidAmount: string;
  paymentMethod: string;
}

export interface ExpenseFormState {
  category: string;
  title: string;
  vendorName: string;
  amount: string;
}

export interface SettleFormState {
  paidAmount: string;
  bonusAmount: string;
  allowanceAmount: string;
  paymentMethod: string;
}

export interface StaffFormState {
  name: string;
  phone: string;
  email: string;
  roleTitle: string;
  department: string;
  employmentType: string;
  defaultDailyRate: string;
  payoutAccount: string;
}

export const INITIAL_STAFF_FORM: StaffFormState = {
  name: "",
  phone: "",
  email: "",
  roleTitle: "",
  department: "Media",
  employmentType: "FREELANCE",
  defaultDailyRate: "4500",
  payoutAccount: "",
};

function escapeCsvCell(val: unknown): string {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: unknown[][]
) {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export function exportEventPnLCsv(eventLedgers: any[], dateStamp: string) {
  downloadCsv(
    `eventora-event-profit-loss-${dateStamp}.csv`,
    [
      "Event Ref",
      "Event Title",
      "Category",
      "Event Date",
      "Client Revenue (BDT)",
      "Staff Base Wages (BDT)",
      "Staff Bonuses & Allowances (BDT)",
      "Total Staff Cost (BDT)",
      "Operational Expenses (BDT)",
      "Total Cost (BDT)",
      "Net Profit (BDT)",
      "Profit Margin %",
    ],
    eventLedgers.map((ev: any) => [
      ev.eventNo || ev.id.slice(0, 8),
      ev.title,
      ev.eventType?.name || "Custom",
      ev.eventDate ? new Date(ev.eventDate).toLocaleDateString() : "TBD",
      ev.financials.clientRevenue,
      ev.financials.staffBaseWages,
      ev.financials.staffBenefits,
      ev.financials.staffCost,
      ev.financials.operationalExpense,
      ev.financials.totalCost,
      ev.financials.netProfit,
      `${ev.financials.profitMarginPct}%`,
    ])
  );
  toast.success("Exported Event Profit & Loss CSV!");
}

export function exportPayrollCsv(allAssignments: any[], dateStamp: string) {
  downloadCsv(
    `eventora-worker-payroll-benefits-${dateStamp}.csv`,
    [
      "Worker Name",
      "Phone",
      "Department",
      "Event Title",
      "Assigned Position",
      "Base Wage (BDT)",
      "Bonus (BDT)",
      "Allowance (BDT)",
      "Total Payable (BDT)",
      "Paid Amount (BDT)",
      "Due Amount (BDT)",
      "Payment Status",
      "Payment Method",
    ],
    allAssignments.map((a: any) => [
      a.staffMember?.name || "",
      a.staffMember?.phone || "",
      a.staffMember?.department || "",
      a.event?.title || "",
      a.position,
      a.baseWage,
      a.bonusAmount,
      a.allowanceAmount,
      a.totalPayable,
      a.paidAmount,
      a.dueAmount,
      a.paymentStatus,
      a.paymentMethod || "",
    ])
  );
  toast.success("Exported Worker Payroll & Benefits CSV!");
}

export function exportExpensesCsv(allExpenses: any[], dateStamp: string) {
  downloadCsv(
    `eventora-operational-expenses-${dateStamp}.csv`,
    ["Event Title", "Category", "Expense Title", "Vendor", "Amount (BDT)", "Status"],
    allExpenses.map((ex: any) => [
      ex.event?.title || "",
      ex.category,
      ex.title,
      ex.vendorName || "",
      ex.amount,
      ex.paymentStatus,
    ])
  );
  toast.success("Exported Operational Expenses CSV!");
}
