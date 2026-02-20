import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWorkspaceMembersOutput } from "@/service-workspaces/dtos/list-workspace-members-output";
import { WorkspaceMemberRepository } from "@/service-workspaces/repositories/workspace-member-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(ListWorkspaceMembersOutput)
export class ListWorkspaceMembersHandler extends APIGatewayLambda<
  EmptyBody,
  ListWorkspaceMembersOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { workspaceId } = parameters.pathParameters;

    await validateWorkspaceAccess(workspaceId);

    const items = await WorkspaceMemberRepository.listByWorkspace(workspaceId);

    return { items };
  }
}
