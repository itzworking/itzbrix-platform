import {
  Attribute,
  AttributeType,
  DecoratedClass,
  OptionalProps,
} from "@itzworking/decorated-class";

import { WorkspaceOutput } from "./workspace-output";

export class ListWorkspacesOutput extends DecoratedClass {
  @Attribute(AttributeType.List, { nestedType: WorkspaceOutput })
  items: WorkspaceOutput[];

  constructor(props?: OptionalProps<ListWorkspacesOutput>) {
    super(props);
  }
}
