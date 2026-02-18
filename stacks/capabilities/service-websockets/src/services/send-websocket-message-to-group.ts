import { logger } from "@itzworking/powertools";

import { GroupWebSocketConnectionRepository } from "../repositories/group-websocket-connection-repository";

import { postToConnection } from "./aws/post-to-connection";
import { removeStaleConnection } from "./remove-stale-connection";
import { WebSocketMessage } from "./types";

import { CognitoGroup } from "@/shared/common/dto/cognito-group";

export const sendWebSocketMessageToGroup = async (
  group: CognitoGroup | undefined | null,
  message: WebSocketMessage,
) => {
  if (!group) return;

  const { items } = await GroupWebSocketConnectionRepository.listByGroup(group);
  for (const item of items) {
    try {
      await postToConnection({
        ConnectionId: item.connectionId,
        Data: JSON.stringify({
          ...message,
          userId: item.userId,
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
