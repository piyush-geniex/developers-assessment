/**
 * Shared utility functions used across the application.
 * Import from here instead of re-defining locally in each file.
 */

// ── Currency ─────────────────────────────────────────────────

/**
 * Formats a number as USD currency. Minimum 2 decimal places.
 * @example formatCurrency(1234.5) → "$1,234.50"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a number as USD currency with no decimal places (for large totals).
 * @example formatCurrencyCompact(1234) → "$1,234"
 */
export function formatCurrencyCompact(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ── Dates ─────────────────────────────────────────────────────

/**
 * Formats an ISO date string as a short month + day (e.g. "Jan 5").
 * Used in compact contexts like table rows.
 */
export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/**
 * Formats an ISO date string with month, day, and year (e.g. "Jan 5, 2025").
 * Used in table period columns.
 */
export function formatDateMedium(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Formats an ISO date string as a full date with weekday (e.g. "Monday, January 5, 2025").
 * Used in detail headers and info cards.
 */
export function formatDateLong(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Formats an ISO date string with a short weekday (e.g. "Mon, Jan 5, 2025").
 * Used in time entry rows.
 */
export function formatDateWithWeekday(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
