import { CONFIG } from "./config";
import { Appointment, DateRange, NextAppointmentResult } from "./types";

const {
  daysBetweenAppointments,
  dateRangeSpanDays,
  maxRetries,
  retryShiftDays,
} = CONFIG.scheduling;

export function calculateNextAppointmentDateRange(
  appointments: Appointment[],
): NextAppointmentResult {
  const latestAppointment = [...appointments].sort((a, b) =>
    b.scheduled_date.localeCompare(a.scheduled_date),
  )[0];

  if (!latestAppointment) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const toDate = new Date(tomorrow);
    toDate.setDate(toDate.getDate() + dateRangeSpanDays);

    return {
      dateRange: {
        from: tomorrow.toISOString().split("T")[0],
        to: toDate.toISOString().split("T")[0],
      },
      maxRetries: 0,
    };
  }

  const inputDate = new Date(latestAppointment.scheduled_date);
  const targetDate = new Date(inputDate);
  targetDate.setDate(targetDate.getDate() + daysBetweenAppointments);

  // Get Monday of the target week
  const dayOfWeek = (targetDate.getDay() + 6) % 7;
  const monday = new Date(targetDate);
  monday.setDate(targetDate.getDate() - dayOfWeek);

  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + dateRangeSpanDays);

  return {
    dateRange: {
      from: monday.toISOString().split("T")[0],
      to: saturday.toISOString().split("T")[0],
    },
    maxRetries,
  };
}

export function shiftDateRange(
  originalDateRange: DateRange,
  currentRetry: number,
): DateRange {
  const fromDate = new Date(originalDateRange.from);

  if (currentRetry === maxRetries) {
    fromDate.setDate(fromDate.getDate() + retryShiftDays);
  } else {
    fromDate.setDate(fromDate.getDate() - retryShiftDays);
  }

  const toDate = new Date(fromDate);
  toDate.setDate(toDate.getDate() + dateRangeSpanDays);

  return {
    from: fromDate.toISOString().split("T")[0],
    to: toDate.toISOString().split("T")[0],
  };
}
