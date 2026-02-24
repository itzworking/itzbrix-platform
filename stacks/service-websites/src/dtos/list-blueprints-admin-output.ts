import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { BlueprintAdminOutput } from "./blueprint-admin-output";

export class ListBlueprintsAdminOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: BlueprintAdminOutput })
  items: BlueprintAdminOutput[];

  constructor(props?: OptionalProps<ListBlueprintsAdminOutput>) {
    super(props);
  }
}
