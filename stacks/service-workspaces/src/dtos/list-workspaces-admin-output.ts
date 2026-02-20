import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WorkspaceAdminOutput } from "./workspace-admin-output";

export class ListWorkspacesAdminOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WorkspaceAdminOutput })
  items: WorkspaceAdminOutput[];

  constructor(props?: OptionalProps<ListWorkspacesAdminOutput>) {
    super(props);
  }
}
