import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class BlueprintConfiguration extends DecoratedClass {
  @Attribute(AttributeType.String)
  systemPrompt: string;

  @Attribute(AttributeType.String)
  source: string;

  constructor(props?: OptionalProps<BlueprintConfiguration>) {
    super(props);
  }
}
