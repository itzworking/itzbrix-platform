import { UserWebSocketConnection } from "../models/user-websocket-connection";
import { GroupWebSocketConnectionRepository } from "../repositories/group-websocket-connection-repository";
import { UserWebSocketConnectionRepository } from "../repositories/user-websocket-connection-repository";

export const removeStaleConnection = async (
  connectionId: string | undefined,
) => {
  if (!connectionId) {
    return;
  }
  const { items } =
    await GroupWebSocketConnectionRepository.listByConnectionId(connectionId);
  for (const item of items) {
    await GroupWebSocketConnectionRepository.delete(item);
  }
  await UserWebSocketConnectionRepository.delete(
    new UserWebSocketConnection({ connectionId }),
  );
};
