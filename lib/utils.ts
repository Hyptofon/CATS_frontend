import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, isValid } from "date-fns";
import { uk } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  const date = parseISO(dateString);
  if (!isValid(date)) return "-";
  return format(date, "dd.MM.yyyy", { locale: uk });
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return "-";
  const date = parseISO(dateString);
  if (!isValid(date)) return "-";
  return format(date, "dd.MM.yyyy HH:mm", { locale: uk });
}

export function formatDateForInput(dateString: string | null | undefined): string {
  if (!dateString) return "";
  const date = parseISO(dateString);
  if (!isValid(date)) return "";
  return format(date, "yyyy-MM-dd");
}

export function isExpired(dateString: string | null | undefined): boolean {
  if (!dateString) return false;
  const date = parseISO(dateString);
  return isValid(date) && date < new Date();
}

export function isFilledToday(dateString: string | null | undefined): boolean {
  if (!dateString) return false;
  const date = parseISO(dateString);
  if (!isValid(date)) return false;
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

export function getRoleName(role: number): string {
  return role === 1 ? "Admin" : "Operator";
}

export function getStatusName(status: string): string {
  return status === "Full" ? "Заповнена" : "Порожня";
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatShelfLife(days: number | null | undefined, hours: number | null | undefined): string {
  let d = days ?? 0;
  let h = hours ?? 0;

  if (d === 0 && h === 0) return "Необмежений";

  // Normalize hours to days
  if (h >= 24) {
    d += Math.floor(h / 24);
    h = h % 24;
  }

  const parts: string[] = [];
  if (d > 0) parts.push(`${d} дн.`);
  if (h > 0) parts.push(`${h} год.`);

  return parts.join(" ");
}
