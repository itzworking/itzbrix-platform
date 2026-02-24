import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class UpdateWebsiteInput extends DecoratedClass {
  @Attribute(AttributeType.String)
  name?: string;

  @Attribute(AttributeType.String)
  description?: string;

  constructor(props?: OptionalProps<UpdateWebsiteInput>) {
    super(props);
  }
}
