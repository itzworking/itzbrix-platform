import {
  Attribute,
  AttributeType,
  DecoratedClass,
  Max,
  Min,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateWebsiteInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  blueprintId?: string;

  @Attribute(AttributeType.String)
  name?: string;

  @Attribute(AttributeType.String)
  description?: string;

  @Attribute(AttributeType.String)
  generationMessage?: string;

  @NotNull
  @Min(1)
  @Max(20)
  @Attribute(AttributeType.List, { nestedType: AttributeType.String })
  locales: string[];

  constructor(props?: OptionalProps<CreateWebsiteInput>) {
    super(props);
  }
}
