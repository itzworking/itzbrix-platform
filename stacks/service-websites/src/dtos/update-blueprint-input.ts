import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class UpdateBlueprintInput extends DecoratedClass {
  @Attribute(AttributeType.String)
  name?: string;

  constructor(props?: OptionalProps<UpdateBlueprintInput>) {
    super(props);
  }
}
