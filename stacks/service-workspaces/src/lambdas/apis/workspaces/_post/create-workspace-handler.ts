import {
  APIGatewayLambda,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";

import { CreateWorkspaceInput } from "@/service-workspaces/dtos/create-workspace-input";
import { WorkspaceOutput } from "@/service-workspaces/dtos/workspace-output";
import { Workspace } from "@/service-workspaces/models/workspace";
import { WorkspaceMember } from "@/service-workspaces/models/workspace-member";
import { WorkspaceMemberRepository } from "@/service-workspaces/repositories/workspace-member-repository";
import { WorkspaceRepository } from "@/service-workspaces/repositories/workspace-repository";
import { getContextUserId } from "@/shared/utils/get-context-user-id";

const DEFAULT_BLUEPRINT_ID = "";

@LambdaInput(CreateWorkspaceInput)
@LambdaOutput(WorkspaceOutput)
export class CreateWorkspaceHandler extends APIGatewayLambda<
  CreateWorkspaceInput,
  WorkspaceOutput
> {
  async handle(body: CreateWorkspaceInput) {
    const userId = getContextUserId();

    const workspace = new Workspace({
      ...body,
      defaultBlueprintId: body.defaultBlueprintId || DEFAULT_BLUEPRINT_ID,
      ownerId: userId,
    });

    await WorkspaceRepository.insert(workspace);

    const member = new WorkspaceMember({
      workspaceId: workspace.id,
      userId,
      role: "owner",
    });

    await WorkspaceMemberRepository.insert(member);

    return workspace;
  }
}
