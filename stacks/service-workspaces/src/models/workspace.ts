import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("Workspace")
@Index({
  PK: ["WORKSPACE", "id"],
  SK: ["WORKSPACE", "id"],
})
@GSI1({
  PK: ["WORKSPACE"],
  SK: ["", "createdAt"],
})
export class Workspace extends SingleTableItem {
  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  ownerId: string;

  @Attribute(AttributeType.String)
  defaultBlueprintId: string;

  constructor(props?: OptionalProps<Workspace>) {
    super(props);
  }
}
