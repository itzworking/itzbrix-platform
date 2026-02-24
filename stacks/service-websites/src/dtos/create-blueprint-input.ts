import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

import { BlueprintConfiguration } from "@/service-websites/models/blueprint-configuration";

export class CreateBlueprintInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  workspaceId?: string;

  @Attribute(AttributeType.Object, { nestedType: BlueprintConfiguration })
  configuration?: BlueprintConfiguration;

  constructor(props?: OptionalProps<CreateBlueprintInput>) {
    super(props);
  }
}
