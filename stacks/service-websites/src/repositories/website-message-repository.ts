import { SingleTableRepository } from "@itzworking/single-table";

import { WebsiteMessage } from "../models/website-message";

class WebsiteMessageRepositoryClass extends SingleTableRepository<WebsiteMessage> {
  override readonly tableName = process.env.WEBSITES_TABLE_NAME || "";

  async listByWebsite(websiteId: string) {
    const item = new WebsiteMessage({ websiteId });
    const { items } = await this.query(item, {
      queryAll: true,
      sortKey: { beginsWith: `${item.key().SK.split("#")[0]}#` },
    });
    return items;
  }
}

export const WebsiteMessageRepository = new WebsiteMessageRepositoryClass();
