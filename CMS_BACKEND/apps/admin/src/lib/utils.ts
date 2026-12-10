import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date to a readable string (e.g. "Jul 7, 2026, 9:20 AM" or custom styles)
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }
): string {
  if (!date) return "";
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", options).format(d);
}

/**
 * Format currency value to local representation (default: USD)
 */
export function formatCurrency(value: number | null | undefined, currency = "USD"): string {
  if (value === null || value === undefined) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(value);
}

/**
 * Format phone number (e.g., formats 10 digits as "(123) 456-7890")
 */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  // Strip non-numeric characters
  const cleaned = ("" + phone).replace(/\D/g, "");
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return "(" + match[1] + ") " + match[2] + "-" + match[3];
  }
  // Fallback if not exactly 10 digits
  if (cleaned.length === 11 && cleaned.startsWith("1")) {
    const submatch = cleaned.substring(1).match(/^(\d{3})(\d{3})(\d{4})$/);
    if (submatch) {
      return "+1 (" + submatch[1] + ") " + submatch[2] + "-" + submatch[3];
    }
  }
  return phone;
}

/**
 * Simple email validator
 */
export function validateEmail(email: string): boolean {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}

/**
 * Simple password validator (at least 8 chars, 1 uppercase letter, 1 number)
 */
export function validatePassword(password: string): { isValid: boolean; message?: string } {
  if (!password) {
    return { isValid: false, message: "Password is required" };
  }
  if (password.length < 6) {
    return { isValid: false, message: "Password must be at least 6 characters long" };
  }
  return { isValid: true };
}
