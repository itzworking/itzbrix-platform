import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WorkspaceMemberOutput } from "./workspace-member-output";

export class ListWorkspaceMembersOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WorkspaceMemberOutput })
  items: WorkspaceMemberOutput[];

  constructor(props?: OptionalProps<ListWorkspaceMembersOutput>) {
    super(props);
  }
}
