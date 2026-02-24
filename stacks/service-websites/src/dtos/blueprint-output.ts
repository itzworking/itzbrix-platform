import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { BlueprintConfiguration } from "@/service-websites/models/blueprint-configuration";

export class BlueprintOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  id: string;

  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  workspaceId?: string;

  @Attribute(AttributeType.Object, { nestedType: BlueprintConfiguration })
  configuration?: BlueprintConfiguration;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  constructor(props?: OptionalProps<BlueprintOutput>) {
    super(props);
  }
}
