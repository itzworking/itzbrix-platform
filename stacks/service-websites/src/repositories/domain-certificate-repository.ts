import { SingleTableRepository } from "@itzworking/single-table";

import { DomainCertificate } from "../models/domain-certificate";

class DomainCertificateRepositoryClass extends SingleTableRepository<DomainCertificate> {
  override readonly tableName = process.env.WEBSITES_TABLE_NAME || "";

  async listAll() {
    const item = new DomainCertificate({});
    const { items } = await this.query(item, { index: "GSI1", queryAll: true });
    return items;
  }

  async listByWorkspace(workspaceId: string) {
    const item = new DomainCertificate({ workspaceId });
    const { items } = await this.query(item, {
      index: "GSI2",
      queryAll: true,
      sortKey: { beginsWith: "DOMAIN_CERTIFICATE#" },
    });
    return items;
  }

  async listByWorkspaceAndBaseDomain(workspaceId: string, baseDomain: string) {
    const item = new DomainCertificate({ workspaceId, baseDomain });
    const { items } = await this.query(item, {
      index: "GSI2",
      queryAll: true,
      sortKey: { beginsWith: `DOMAIN_CERTIFICATE#${baseDomain}#` },
    });
    return items;
  }
}

export const DomainCertificateRepository =
  new DomainCertificateRepositoryClass();
