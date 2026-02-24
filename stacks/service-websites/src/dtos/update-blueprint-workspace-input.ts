import {
  Attribute,
  AttributeType,
  DecoratedClass,
  NotBlank,
  NotNull,
  OptionalProps,
} from "@itzworking/decorated-class";

export class UpdateBlueprintWorkspaceInput extends DecoratedClass {
  @NotNull
  @NotBlank
  @Attribute(AttributeType.String)
  workspaceId: string;

  constructor(props?: OptionalProps<UpdateBlueprintWorkspaceInput>) {
    super(props);
  }
}
