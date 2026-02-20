import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

export class WorkspaceMemberOutput extends DecoratedClass {
  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  userId: string;

  @Attribute(AttributeType.String)
  role: string;

  @Attribute(AttributeType.Date)
  createdAt: Date;

  constructor(props?: OptionalProps<WorkspaceMemberOutput>) {
    super(props);
  }
}
