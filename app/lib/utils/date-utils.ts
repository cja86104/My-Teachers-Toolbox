import { format, startOfWeek, addDays, parseISO } from "date-fns";

export function getWeekDates(weekStartDate: Date | string): Date[] {
  const start =
    typeof weekStartDate === "string" ? parseISO(weekStartDate) : weekStartDate;
  const monday = startOfWeek(start, { weekStartsOn: 1 });

  return Array.from({ length: 5 }, (_, i) => addDays(monday, i));
}

export function formatWeekRange(weekStartDate: Date | string): string {
  const dates = getWeekDates(weekStartDate);
  const start = format(dates[0], "MMM d");
  const end = format(dates[4], "MMM d, yyyy");
  return `${start} - ${end}`;
}

export function getDayName(dayOfWeek: number): string {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  return days[dayOfWeek - 1];
}

export function formatDate(
  date: Date | string,
  formatStr: string = "PPP",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, formatStr);
}
