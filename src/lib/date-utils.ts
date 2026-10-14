import { DayBooking } from "@/types/booking";

// Formats a Date to "YYYY-MM-DD"
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Parses "YYYY-MM-DD" to Date
export function parseDateString(str: string): Date {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Get Monday of the week for given date
export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  // day: 0 is Sunday, 1 is Monday ... 6 is Saturday
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Get array of 7 days (Monday to Sunday) for the week containing `referenceDate`
export function getDaysOfWeek(referenceDate: Date): Date[] {
  const monday = getMondayOfWeek(referenceDate);
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(monday);
    nextDay.setDate(monday.getDate() + i);
    days.push(nextDay);
  }
  return days;
}

// Vietnamese day of week strings
export function getDayOfWeekNameVN(date: Date): string {
  const days = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
  return days[date.getDay()];
}

export function getShortDayOfWeekVN(date: Date): string {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return days[date.getDay()];
}

// Formats as "14/10"
export function formatDayMonth(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}`;
}

// Formats as "Tháng 10, 2026"
export function formatMonthYearVN(date: Date): string {
  return `Tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
}

// Formats week range e.g. "13/10 - 19/10, 2026"
export function formatWeekRangeVN(referenceDate: Date): string {
  const days = getDaysOfWeek(referenceDate);
  const first = days[0];
  const last = days[6];
  return `${formatDayMonth(first)} - ${formatDayMonth(last)}, ${first.getFullYear()}`;
}

// Check if two dates are same calendar day
export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// Calculate status for 3 slots
export interface DayOccupancy {
  bookedCount: number;
  badgeText: string;
  badgeType: "available" | "partial" | "full";
}

export function getDayOccupancy(booking?: DayBooking): DayOccupancy {
  if (!booking || !booking.slots) {
    return {
      bookedCount: 0,
      badgeText: "Trống cả 3",
      badgeType: "available",
    };
  }

  let count = 0;
  if (booking.slots["9h"]?.isBooked) count++;
  if (booking.slots["12h"]?.isBooked) count++;
  if (booking.slots["15h"]?.isBooked) count++;

  if (count === 0) {
    return {
      bookedCount: 0,
      badgeText: "Trống cả 3",
      badgeType: "available",
    };
  }

  if (count === 3) {
    return {
      bookedCount: 3,
      badgeText: "Full (3/3)",
      badgeType: "full",
    };
  }

  return {
    bookedCount: count,
    badgeText: `Còn slot (${count}/3)`,
    badgeType: "partial",
  };
}

// Get days in month for Month view
export function getDaysInMonthGrid(year: number, month: number): { date: Date; isCurrentMonth: boolean }[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // We want the grid to start on Monday
  const startDay = getMondayOfWeek(firstDayOfMonth);

  // End day should be the Sunday after lastDayOfMonth
  const dayOfWeekLast = lastDayOfMonth.getDay();
  const diffToEndSunday = dayOfWeekLast === 0 ? 0 : 7 - dayOfWeekLast;
  const endDay = new Date(lastDayOfMonth);
  endDay.setDate(lastDayOfMonth.getDate() + diffToEndSunday);

  const days: { date: Date; isCurrentMonth: boolean }[] = [];
  const current = new Date(startDay);

  while (current <= endDay) {
    days.push({
      date: new Date(current),
      isCurrentMonth: current.getMonth() === month,
    });
    current.setDate(current.getDate() + 1);
  }

  return days;
}
