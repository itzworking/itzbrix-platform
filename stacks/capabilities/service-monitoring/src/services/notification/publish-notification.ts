import { logger } from "@itzworking/powertools";

export interface DiscordEmbed {
  title?: string;
  type?: string; // Discord API defaults to "rich"
  description?: string;
  url?: string;
  timestamp?: string; // ISO8601 timestamp
  color?: number; // Color in decimal
  footer?: {
    text: string;
    icon_url?: string;
  };
  image?: {
    url: string;
    height?: number;
    width?: number;
  };
  thumbnail?: {
    url: string;
    height?: number;
    width?: number;
  };
  author?: {
    name: string;
    url?: string;
    icon_url?: string;
  };
  fields?: {
    name: string;
    value: string;
    inline?: boolean;
  }[];
}

export const publishNotification = async (embeds: DiscordEmbed[]) => {
  const body = JSON.stringify({ embeds });
  logger.debug("Sending Discord notification", {
    embedCount: embeds.length,
    body,
  });

  // const url = await SSMParameterStore.requireParameter(
  //   "/notifications/discord/webhooks/alarms"
  // );
  const url =
    "https://discord.com/api/webhooks/1419330270766825552/lr6AMTE1nCFxLq4MElUtIZykEQMexGOc_3rrRopR8OgPu9x6JUnWx0G8tNgqYThCjMzB";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("Discord notification failed", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      return;
    }

    logger.info("Discord notification sent successfully", {
      status: response.status,
      embedCount: embeds.length,
    });
  } catch (error) {
    logger.error("Failed to send Discord notification", {
      error: error instanceof Error ? error.message : "unknown",
      embedCount: embeds.length,
    });
  }
};
