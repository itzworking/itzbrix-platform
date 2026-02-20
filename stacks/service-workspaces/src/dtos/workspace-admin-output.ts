import { OptionalProps } from "@itzworking/decorated-class";

import { WorkspaceOutput } from "./workspace-output";

export class WorkspaceAdminOutput extends WorkspaceOutput {
  constructor(props?: OptionalProps<WorkspaceAdminOutput>) {
    super(props);
  }
}
