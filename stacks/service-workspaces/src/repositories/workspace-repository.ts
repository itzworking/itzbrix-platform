import { SingleTableRepository } from "@itzworking/single-table";

import { Workspace } from "../models/workspace";

class WorkspaceRepositoryClass extends SingleTableRepository<Workspace> {
  override readonly tableName = process.env.WORKSPACES_TABLE_NAME || "";

  async listAll() {
    const item = new Workspace({});
    const { items } = await this.query(item, { index: "GSI1", queryAll: true });
    return items;
  }
}

export const WorkspaceRepository = new WorkspaceRepositoryClass();
