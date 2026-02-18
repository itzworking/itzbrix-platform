import { logger } from "@itzworking/powertools";

import { UserWebSocketConnectionRepository } from "../repositories/user-websocket-connection-repository";

import { postToConnection } from "./aws/post-to-connection";
import { removeStaleConnection } from "./remove-stale-connection";
import { WebSocketMessage } from "./types";

export const sendWebSocketMessageToUser = async (
  userId: string | undefined | null,
  message: WebSocketMessage,
) => {
  if (!userId) return;

  const { items } =
    await UserWebSocketConnectionRepository.listByUserId(userId);
  for (const item of items) {
    try {
      await postToConnection({
        ConnectionId: item.connectionId,
        Data: JSON.stringify({
          ...message,
          userId,
          timestamp: Math.floor(Date.now() / 1000),
          from: process.env.SERVICE_NAME,
        }),
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error.statusCode === 410 || error.name === "GoneException") {
        logger.debug(`Connection ${item.connectionId} is stale, removing...`);
        await removeStaleConnection(item.connectionId);
      }
    }
  }
};
