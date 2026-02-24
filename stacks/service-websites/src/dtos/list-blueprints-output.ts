import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { BlueprintOutput } from "./blueprint-output";

export class ListBlueprintsOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: BlueprintOutput })
  items: BlueprintOutput[];

  constructor(props?: OptionalProps<ListBlueprintsOutput>) {
    super(props);
  }
}
