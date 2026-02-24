import { SingleTableRepository } from "@itzworking/single-table";

import { Website } from "../models/website";

class WebsiteRepositoryClass extends SingleTableRepository<Website> {
  override readonly tableName = process.env.WEBSITES_TABLE_NAME || "";

  async listByWorkspace(workspaceId: string) {
    const item = new Website({ workspaceId });
    const { items } = await this.query(item, {
      index: "GSI1",
      queryAll: true,
    });
    return items;
  }

  async listAll() {
    const item = new Website({});
    const { items } = await this.query(item, { index: "GSI2", queryAll: true });
    return items;
  }
}

export const WebsiteRepository = new WebsiteRepositoryClass();
