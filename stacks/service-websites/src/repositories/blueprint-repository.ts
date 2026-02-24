import { SingleTableRepository } from "@itzworking/single-table";

import { Blueprint } from "../models/blueprint";

class BlueprintRepositoryClass extends SingleTableRepository<Blueprint> {
  override readonly tableName = process.env.WEBSITES_TABLE_NAME || "";

  async listAll() {
    const item = new Blueprint({});
    const { items } = await this.query(item, { index: "GSI1", queryAll: true });
    return items;
  }

  async listByWorkspace(workspaceId: string) {
    const item = new Blueprint({ workspaceId });
    const { items } = await this.query(item, {
      index: "GSI2",
      queryAll: true,
    });
    return items;
  }

  async listPublic() {
    return this.listByWorkspace("public");
  }
}

export const BlueprintRepository = new BlueprintRepositoryClass();
