import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class WebsiteDomainOutput extends DecoratedClass {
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

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  constructor(props?: OptionalProps<WebsiteDomainOutput>) {
    super(props);
  }
}
