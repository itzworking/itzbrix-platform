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

import { BlueprintConfiguration } from "./blueprint-configuration";

@Entity("Blueprint")
@Index({
  PK: ["BLUEPRINT", "id"],
  SK: ["BLUEPRINT", "id"],
})
@GSI1({
  PK: ["BLUEPRINT"],
  SK: ["", "createdAt"],
})
@GSI2({
  PK: ["WORKSPACE", "workspaceId"],
  SK: ["BLUEPRINT", "id"],
})
export class Blueprint extends SingleTableItem {
  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  workspaceId?: string;

  @Attribute(AttributeType.Object, { nestedType: BlueprintConfiguration })
  configuration?: BlueprintConfiguration;

  constructor(props?: OptionalProps<Blueprint>) {
    super(props);
  }
}
