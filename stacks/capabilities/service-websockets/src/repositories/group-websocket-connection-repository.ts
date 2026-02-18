import { SingleTableRepository } from "@itzworking/single-table";

import { GroupWebSocketConnection } from "../models/group-websocket-connection";

class GroupWebSocketConnectionRepositoryClass extends SingleTableRepository<GroupWebSocketConnection> {
  override readonly tableName =
    process.env.WEBSOCKET_CONNECTIONS_TABLE_NAME || "";

  async listByGroup(group: string) {
    const item = new GroupWebSocketConnection({ group });
    return await this.query(item, {
      index: "GSI1",
      queryAll: true,
      sortKey: {
        beginsWith: item.gsi1sk().split("#")[0] + "#",
      },
    });
  }

  async listByConnectionId(connectionId: string) {
    const item = new GroupWebSocketConnection({ connectionId });
    return await this.query(item, {
      queryAll: true,
      sortKey: {
        beginsWith: item.sk().split("#")[0] + "#",
      },
    });
  }
}

export const GroupWebSocketConnectionRepository =
  new GroupWebSocketConnectionRepositoryClass();
