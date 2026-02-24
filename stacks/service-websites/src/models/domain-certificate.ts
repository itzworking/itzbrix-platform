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

@Entity("DomainCertificate")
@Index({
  PK: ["DOMAIN_CERTIFICATE", "id"],
  SK: ["DOMAIN_CERTIFICATE", "id"],
})
@GSI1({
  PK: ["DOMAIN_CERTIFICATE"],
  SK: ["", "createdAt"],
})
@GSI2({
  PK: ["WORKSPACE", "workspaceId"],
  SK: ["DOMAIN_CERTIFICATE", "baseDomain", "id"],
})
export class DomainCertificate extends SingleTableItem {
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

  constructor(props?: OptionalProps<DomainCertificate>) {
    super(props);
  }
}
