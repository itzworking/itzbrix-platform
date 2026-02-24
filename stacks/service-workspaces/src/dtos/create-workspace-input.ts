import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class CreateWorkspaceInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  defaultBlueprintId?: string;

  constructor(props?: OptionalProps<CreateWorkspaceInput>) {
    super(props);
  }
}
