import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

import { BlueprintConfiguration } from "@/service-websites/models/blueprint-configuration";

export class UpdateBlueprintConfigurationInput extends DecoratedClass {
  @NotNull
  @Attribute(AttributeType.Object, { nestedType: BlueprintConfiguration })
  configuration: BlueprintConfiguration;

  constructor(props?: OptionalProps<UpdateBlueprintConfigurationInput>) {
    super(props);
  }
}
