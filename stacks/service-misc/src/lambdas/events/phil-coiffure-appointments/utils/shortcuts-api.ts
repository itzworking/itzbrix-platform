import { logger } from "@itzworking/powertools";

import { buildOAuthHeader } from "./oauth";
import { Appointment, DateRange } from "./types";

const BASE_HEADERS: Record<string, string> = {
  Accept: "application/json, text/plain, */*",
  Origin: "https://home.shortcutssoftware.com",
  Referer: "https://home.shortcutssoftware.com/",
  Priority: "u=1, i",
};

const FUTURE_APPOINTMENTS_URL =
  "https://pos.shortcutssoftware.com/webapi/company/18106/customer_session/vYlHBQaiuvOl12Uv/customer/appointments";

const APPOINTMENT_AVAILABILITIES_URL =
  "https://pos.shortcutssoftware.com/webapi/site/43051/appointment_availabilities";

export async function getFutureAppointments(): Promise<Appointment[]> {
  const scheduledFromDate = new Date().toISOString().split(".")[0];

  const queryParams: Record<string, string> = {
    sort_by: "scheduled_date,start_time",
    is_active: "true",
    scheduled_from_date: scheduledFromDate,
    scheduled_to_date: "9999-12-30",
    is_include_related_customers_appointments: "true",
  };

  const oauthHeader = buildOAuthHeader(
    "GET",
    FUTURE_APPOINTMENTS_URL,
    queryParams,
  );

  const queryString = new URLSearchParams(queryParams).toString();
  const url = `${FUTURE_APPOINTMENTS_URL}?${queryString}`;

  logger.info("Fetching future appointments");

  const response = await fetch(url, {
    method: "GET",
    headers: { ...BASE_HEADERS, Authorization: oauthHeader },
  });

  if (!response.ok) {
    const error = await response.text();
    logger.error("Failed to fetch future appointments", {
      status: response.status,
      error,
    });
    throw new Error(`Failed to fetch future appointments: ${response.status}`);
  }

  const data = await response.json();
  return data.appointments ?? [];
}

export async function getAvailableAppointments(
  dateRange: DateRange,
): Promise<unknown[]> {
  const oauthHeader = buildOAuthHeader("POST", APPOINTMENT_AVAILABILITIES_URL);

  const body = {
    sort_services: true,
    is_rebooking: true,
    date_time_filter: [
      {
        start_time: "00:00:00",
        finish_time: "23:59:59",
        from_date: dateRange.from,
        to_date: dateRange.to,
        days_of_week: [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
      },
    ],
    page_number: 1,
    requested_services: [
      {
        employee_type: "specified",
        gender_code: "unknown",
        links: [
          {
            rel: "site/service",
            href: "https://pos.shortcutssoftware.com/webapi/site/43051/service/45",
          },
          {
            rel: "site/employee",
            href: "https://pos.shortcutssoftware.com/webapi/site/43051/employee/2",
          },
        ],
      },
    ],
  };

  logger.info("Checking available appointments", { dateRange });

  const response = await fetch(APPOINTMENT_AVAILABILITIES_URL, {
    method: "POST",
    headers: {
      ...BASE_HEADERS,
      Authorization: oauthHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    logger.error("Failed to fetch available appointments", {
      status: response.status,
      error,
    });
    throw new Error(
      `Failed to fetch available appointments: ${response.status}`,
    );
  }

  const data = await response.json();
  return data.available_appointments ?? [];
}
