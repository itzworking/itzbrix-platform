import {
  Attribute,
  AttributeType,
  OptionalProps,
} from "@itzworking/decorated-class";
import { Entity, GSI1, Index, SingleTableItem } from "@itzworking/single-table";

@Entity("WorkspaceMember")
@Index({
  PK: ["WORKSPACE", "workspaceId"],
  SK: ["WORKSPACE_MEMBER", "userId"],
})
@GSI1({
  PK: ["USER", "userId"],
  SK: ["WORKSPACE", "workspaceId"],
})
export class WorkspaceMember extends SingleTableItem {
  @Attribute(AttributeType.String)
  workspaceId: string;

  @Attribute(AttributeType.String)
  userId: string;

  @Attribute(AttributeType.String)
  role: "owner" | "admin" | "member";

  constructor(props?: OptionalProps<WorkspaceMember>) {
    super(props);
  }

  generateId(): string {
    return `${this.workspaceId}_${this.userId}`;
  }
}
