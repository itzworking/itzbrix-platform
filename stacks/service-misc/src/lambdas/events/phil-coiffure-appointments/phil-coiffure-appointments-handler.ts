import { EventLambda } from "@itzworking/base-lambda";
import { EmptyBody, logger } from "@itzworking/powertools";

import {
  calculateNextAppointmentDateRange,
  formatDiscordMessage,
  getAvailableAppointments,
  getFutureAppointments,
  sendDiscordNotification,
  shiftDateRange,
} from "./utils";

type InputBody = EmptyBody;

export class PhilCoiffureAppointmentsHandler extends EventLambda<InputBody> {
  async handle() {
    const appointments = await getFutureAppointments();
    const bookedAppointments = appointments.filter(
      (a) => a.status_code === "booked",
    );

    logger.info("Fetched future appointments", {
      total: appointments.length,
      booked: bookedAppointments.length,
    });

    const { dateRange: initialDateRange, maxRetries } =
      calculateNextAppointmentDateRange(appointments);

    let availableAppointments: unknown[] = [];
    let currentDateRange = initialDateRange;
    let retriesLeft = maxRetries;

    while (true) {
      availableAppointments = await getAvailableAppointments(currentDateRange);

      if (availableAppointments.length > 0 || retriesLeft <= 0) {
        break;
      }

      currentDateRange = shiftDateRange(initialDateRange, retriesLeft);
      retriesLeft -= 2;
    }

    const hasAvailability = availableAppointments.length > 0;

    logger.info("Availability check complete", {
      hasAvailability,
      availableCount: availableAppointments.length,
      dateRange: currentDateRange,
    });

    const message = formatDiscordMessage(bookedAppointments, hasAvailability);
    await sendDiscordNotification(message);
  }
}
