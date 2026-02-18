import { SingleTableRepository } from "@itzworking/single-table";

import { UserWebSocketConnection } from "../models/user-websocket-connection";

class UserWebSocketConnectionRepositoryClass extends SingleTableRepository<UserWebSocketConnection> {
  override readonly tableName =
    process.env.WEBSOCKET_CONNECTIONS_TABLE_NAME || "";

  async listByUserId(userId: string) {
    const item = new UserWebSocketConnection({ userId });
    return await this.query(item, {
      index: "GSI1",
      queryAll: true,
      sortKey: {
        beginsWith: item.gsi1sk().split("#")[0] + "#",
      },
    });
  }
}

export const UserWebSocketConnectionRepository =
  new UserWebSocketConnectionRepositoryClass();
