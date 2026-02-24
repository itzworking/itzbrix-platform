import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class WorkspaceOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  id: string;

  @Attribute(AttributeType.String)
  name: string;

  @Attribute(AttributeType.String)
  ownerId: string;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  @Attribute(AttributeType.Date)
  updatedAt: Date;

  @Attribute(AttributeType.String)
  defaultBlueprintId: string;

  constructor(props?: OptionalProps<WorkspaceOutput>) {
    super(props);
  }
}
