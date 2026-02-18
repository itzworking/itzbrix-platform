import { logger } from "@itzworking/powertools";

import { ContactRequest } from "../models/contact-request";

const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/PLACEHOLDER";

export const publishContactNotification = async (
  contactRequest: ContactRequest,
) => {
  const embed = {
    title: "New Contact Request",
    color: 0xc74422, // ITzBrix primary color
    fields: [
      {
        name: "Name",
        value: `${contactRequest.firstName} ${contactRequest.lastName}`,
        inline: true,
      },
      {
        name: "Email",
        value: contactRequest.email,
        inline: true,
      },
      {
        name: "Phone",
        value: contactRequest.phone,
        inline: true,
      },
      {
        name: "Company",
        value: contactRequest.companyName || "-",
        inline: true,
      },
      {
        name: "Expected volume",
        value: contactRequest.expectedVolume,
        inline: true,
      },
      ...(contactRequest.useCase
        ? [
            {
              name: "Use case",
              value: contactRequest.useCase,
              inline: false,
            },
          ]
        : []),
    ],
    timestamp: new Date().toISOString(),
  };

  try {
    const response = await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed] }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Discord notification failed", {
        status: response.status,
        error: errorText,
      });
      return;
    }

    logger.info("Discord notification sent successfully");
  } catch (error) {
    logger.error("Failed to send Discord notification", {
      error: error instanceof Error ? error.message : "unknown",
    });
  }
};
