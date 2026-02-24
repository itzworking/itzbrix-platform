import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import {
  Entity,
  GSI1,
  GSI2,
  Index,
  SingleTableItem,
} from "@itzworking/single-table";

@Entity("WebsiteDomain")
@Index({
  PK: ["WEBSITE", "websiteId"],
  SK: ["WEBSITE_DOMAIN", "domainName"],
})
@GSI1({
  PK: ["WEBSITE_DOMAIN"],
  SK: ["", "createdAt"],
})
@GSI2({
  PK: ["WEBSITE_DOMAIN", "domainName"],
  SK: ["WEBSITE_DOMAIN", "domainName"],
})
export class WebsiteDomain extends SingleTableItem {
  @Attribute(AttributeType.String)
  websiteId: string;

  @Attribute(AttributeType.String)
  domainName: string;

  @Attribute(AttributeType.String)
  domainType: string;

  @Attribute(AttributeType.Boolean)
  isPrimary: boolean;

  @Attribute(AttributeType.String)
  status: string;

  @Attribute(AttributeType.String)
  distributionDomainName?: string;

  @Attribute(AttributeType.String)
  tenantId?: string;

  @Attribute(AttributeType.String)
  certificateId?: string;

  constructor(props?: OptionalProps<WebsiteDomain>) {
    super(props);
  }
}
