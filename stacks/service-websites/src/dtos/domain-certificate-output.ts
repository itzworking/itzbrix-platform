import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class DomainCertificateOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  id: string;

  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  domainName: string;

  @Attribute(AttributeType.String)
  baseDomain: string;

  @Attribute(AttributeType.Boolean)
  isWildcard: boolean;

  @Attribute(AttributeType.String)
  certificateArn?: string;

  @Attribute(AttributeType.String)
  status: string;

  @Attribute(AttributeType.String)
  validationCname?: string;

  @Attribute(AttributeType.String)
  validationCvalue?: string;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  constructor(props?: OptionalProps<DomainCertificateOutput>) {
    super(props);
  }
}
