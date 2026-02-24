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

@Entity("Website")
@Index({
  PK: ["WEBSITE", "id"],
  SK: ["WEBSITE", "id"],
})
@GSI1({
  PK: ["WORKSPACE", "workspaceId"],
  SK: ["WEBSITE", "id"],
})
@GSI2({
  PK: ["WEBSITE"],
  SK: ["", "createdAt"],
})
export class Website extends SingleTableItem {
  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  blueprintId: string;

  @Attribute(AttributeType.String)
  name?: string;

  @Attribute(AttributeType.String)
  description?: string;

  @Attribute(AttributeType.String)
  generationMessage?: string;

  @Attribute(AttributeType.String)
  generationStatus: string;

  @Attribute(AttributeType.Date)
  generatedAt?: Date;

  @Attribute(AttributeType.String)
  latestRevisionId?: string;

  @Attribute(AttributeType.String)
  publishedRevisionId?: string;

  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  locales?: string[];

  constructor(props?: OptionalProps<Website>) {
    super(props);
  }
}
