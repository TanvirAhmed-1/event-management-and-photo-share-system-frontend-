import type { GuestGroup, GuestRsvpStatus, GuestEventMeta, EventGuest } from "@/redux/features/guest/guestApi";

export const GUEST_GROUP_OPTIONS: Array<{ value: GuestGroup; label: string }> = [
  { value: "BRIDE_SIDE", label: "Bride Side" },
  { value: "GROOM_SIDE", label: "Groom Side" },
  { value: "FAMILY", label: "Family" },
  { value: "FRIENDS", label: "Friends" },
  { value: "VIP", label: "VIP" },
  { value: "CORPORATE", label: "Corporate" },
  { value: "OTHER", label: "Other" },
];

export const GUEST_STATUS_OPTIONS: Array<{ value: GuestRsvpStatus; label: string }> = [
  { value: "INVITED", label: "Invited / Pending" },
  { value: "CONFIRMED", label: "Confirmed (Going)" },
  { value: "MAYBE", label: "Maybe" },
  { value: "DECLINED", label: "Declined" },
];

export const MEAL_PRESETS = [
  "Standard",
  "Kacchi Mutton",
  "Chicken Roast",
  "Beef Tehari",
  "Vegetarian",
  "Kids Meal",
];

export function formatGuestGroup(group: string): string {
  const match = GUEST_GROUP_OPTIONS.find((o) => o.value === group);
  return match?.label || group;
}

export function formatRsvpStatus(status: string): string {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed";
    case "MAYBE":
      return "Maybe";
    case "DECLINED":
      return "Declined";
    default:
      return "Pending";
  }
}

export function getRsvpBadgeClass(status: string): string {
  switch (status) {
    case "CONFIRMED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "MAYBE":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "DECLINED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function buildGuestInviteUrl(
  eventIdOrCode: string,
  inviteToken?: string
): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://eventora.com.bd";
  const base = `${origin}/rsvp/${encodeURIComponent(eventIdOrCode)}`;
  return inviteToken ? `${base}?t=${encodeURIComponent(inviteToken)}` : base;
}

export function buildWhatsAppInviteUrl(
  event: Pick<GuestEventMeta, "id" | "eventNo" | "title" | "eventDate" | "venue">,
  guest?: Pick<EventGuest, "name" | "phone" | "inviteToken">
): string {
  const key = event.eventNo || event.id;
  const rsvpUrl = buildGuestInviteUrl(key, guest?.inviteToken);
  const dateStr = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Date TBD";
  const greeting = guest ? `Assalamu Alaikum ${guest.name},` : "Assalamu Alaikum,";
  const message = `${greeting}\n\nYou are warmly invited to *${event.title}*!\n📅 ${dateStr}${
    event.venue ? `\n📍 ${event.venue}` : ""
  }\n\nPlease confirm your RSVP & get your QR Entry Pass here:\n${rsvpUrl}`;

  const digits = (guest?.phone || "").replace(/[^\d]/g, "");
  let waNumber = "";
  if (digits.length >= 10) {
    waNumber = digits.startsWith("01") ? `88${digits}` : digits;
  }

  const base = waNumber ? `https://wa.me/${waNumber}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export interface ParsedCsvGuest {
  name: string;
  phone: string | null;
  email: string | null;
  group: GuestGroup;
  isVip: boolean;
  partySize: number;
  tableNumber: string | null;
  mealPreference: string | null;
}

function mapGroupAlias(raw: string): GuestGroup {
  const s = raw.trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (s.includes("BRIDE")) return "BRIDE_SIDE";
  if (s.includes("GROOM")) return "GROOM_SIDE";
  if (s.includes("FAM")) return "FAMILY";
  if (s.includes("VIP")) return "VIP";
  if (s.includes("CORP") || s.includes("OFFICE") || s.includes("WORK")) return "CORPORATE";
  if (s.includes("FRIEND")) return "FRIENDS";
  if (
    ["BRIDE_SIDE", "GROOM_SIDE", "FAMILY", "FRIENDS", "VIP", "CORPORATE", "OTHER"].includes(s)
  ) {
    return s as GuestGroup;
  }
  return "FRIENDS";
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseGuestCsvText(rawText: string): ParsedCsvGuest[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstCols = splitCsvLine(lines[0]).map((c) => c.toLowerCase());
  const looksLikeHeader =
    firstCols[0]?.includes("name") ||
    firstCols.some((c) => c === "phone" || c === "group" || c === "party" || c === "meal");

  const startIdx = looksLikeHeader ? 1 : 0;
  const rows: ParsedCsvGuest[] = [];

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const name = (cols[0] || "").trim();
    if (!name) continue;

    // Supports: Name, Phone, Group, PartySize, Table, Meal, Email
    const phone = cols[1]?.trim() || null;
    const group = cols[2] ? mapGroupAlias(cols[2]) : "FRIENDS";
    const partyRaw = Number(cols[3]);
    const partySize =
      Number.isFinite(partyRaw) && partyRaw >= 1 ? Math.min(50, Math.round(partyRaw)) : 1;
    const tableNumber = cols[4]?.trim() || null;
    const mealPreference = cols[5]?.trim() || null;
    const email = cols[6]?.trim() && cols[6].includes("@") ? cols[6].trim() : null;

    rows.push({
      name,
      phone,
      email,
      group,
      isVip: group === "VIP",
      partySize,
      tableNumber,
      mealPreference,
    });
  }

  return rows;
}
