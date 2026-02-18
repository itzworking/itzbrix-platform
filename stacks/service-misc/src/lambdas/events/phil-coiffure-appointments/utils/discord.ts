import { logger } from "@itzworking/powertools";

import { CONFIG } from "./config";
import { Appointment } from "./types";

export function formatDiscordMessage(
  bookedAppointments: Appointment[],
  hasAvailability: boolean,
): string {
  let message = `:barber: **Phil' Coiffure**\n\n`;

  if (hasAvailability) {
    message +=
      "Nouvelles dispos! [:green_circle:](https://home.shortcutssoftware.com/philcoiffure) \n\n";
  } else {
    message += "Pas de nouvelle dispo :red_circle: \n\n";
  }

  if (!bookedAppointments.length) {
    return message;
  }

  const formatter = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  message += "Prochains rendez-vous :\n";

  for (const appointment of bookedAppointments) {
    const d = new Date(appointment.scheduled_date);
    const formatted = formatter.format(d);
    const time = appointment.start_time.split(":").slice(0, 2).join("h");
    message += `- ${formatted} (${time})\n`;
  }

  return message;
}

export async function sendDiscordNotification(message: string): Promise<void> {
  logger.info("Sending Discord notification");

  const response = await fetch(CONFIG.discord.webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: message }),
  });

  if (!response.ok) {
    const error = await response.text();
    logger.error("Failed to send Discord notification", {
      status: response.status,
      error,
    });
    throw new Error(`Failed to send Discord notification: ${response.status}`);
  }

  logger.info("Discord notification sent successfully");
}
