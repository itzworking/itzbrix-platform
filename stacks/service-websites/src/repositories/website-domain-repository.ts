import { SingleTableRepository } from "@itzworking/single-table";

import { WebsiteDomain } from "../models/website-domain";

class WebsiteDomainRepositoryClass extends SingleTableRepository<WebsiteDomain> {
  override readonly tableName = process.env.WEBSITES_TABLE_NAME || "";

  async listByWebsite(websiteId: string) {
    const item = new WebsiteDomain({ websiteId, domainName: "" });
    const { items } = await this.query(item, {
      queryAll: true,
      sortKey: { beginsWith: `${item.key().SK.split("#")[0]}#` },
    });
    return items;
  }

  async getByDomainName(domainName: string) {
    const item = new WebsiteDomain({ domainName, websiteId: "" });
    const { items } = await this.query(item, { index: "GSI2" });
    return items[0];
  }

  async listAll() {
    const item = new WebsiteDomain({});
    const { items } = await this.query(item, { index: "GSI1", queryAll: true });
    return items;
  }
}

export const WebsiteDomainRepository = new WebsiteDomainRepositoryClass();
