import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("ContactRequest")
@Index({
  PK: ["CONTACT_REQUEST", "id"],
  SK: ["CONTACT_REQUEST", "id"],
})
@GSI1({
  PK: ["CONTACT_REQUEST"],
  SK: ["", "timestamp"],
})
export class ContactRequest extends SingleTableItem {
  @Attribute(AttributeType.Integer)
  timestamp: number;

  @Attribute(AttributeType.String)
  firstName: string;

  @Attribute(AttributeType.String)
  lastName: string;

  @Attribute(AttributeType.String)
  email: string;

  @Attribute(AttributeType.String)
  phone: string;

  @Attribute(AttributeType.String)
  companyName?: string;

  @Attribute(AttributeType.String)
  expectedVolume: string;

  @Attribute(AttributeType.String)
  useCase?: string;

  @Attribute(AttributeType.String)
  referer?: string;

  constructor(props?: OptionalProps<ContactRequest>) {
    super(props);
    this.timestamp = this.createdAt.getTime();
  }
}
