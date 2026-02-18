export interface Appointment {
  scheduled_date: string;
  start_time: string;
  status_code: string;
}

export interface DateRange {
  from: string;
  to: string;
}

export interface NextAppointmentResult {
  dateRange: DateRange;
  maxRetries: number;
}
