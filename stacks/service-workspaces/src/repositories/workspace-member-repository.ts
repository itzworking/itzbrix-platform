import { SingleTableRepository } from "@itzworking/single-table";

import { WorkspaceMember } from "../models/workspace-member";

class WorkspaceMemberRepositoryClass extends SingleTableRepository<WorkspaceMember> {
  override readonly tableName = process.env.WORKSPACES_TABLE_NAME || "";

  async getMembership(workspaceId: string, userId: string) {
    const item = new WorkspaceMember({ workspaceId, userId });
    return await this.get(item);
  }

  async listByWorkspace(workspaceId: string) {
    const item = new WorkspaceMember({ workspaceId, userId: "" });
    const { items } = await this.query(item, {
      queryAll: true,
      sortKey: { beginsWith: `${item.key().SK.split("#")[0]}#` },
    });
    return items;
  }

  async listByUser(userId: string) {
    const item = new WorkspaceMember({ userId, workspaceId: "" });
    const { items } = await this.query(item, {
      index: "GSI1",
      queryAll: true,
    });
    return items;
  }
}

export const WorkspaceMemberRepository = new WorkspaceMemberRepositoryClass();
