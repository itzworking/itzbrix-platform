import { APIGatewayLambda, LambdaOutput } from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWorkspacesOutput } from "@/service-workspaces/dtos/list-workspaces-output";
import { Workspace } from "@/service-workspaces/models/workspace";
import { WorkspaceMemberRepository } from "@/service-workspaces/repositories/workspace-member-repository";
import { WorkspaceRepository } from "@/service-workspaces/repositories/workspace-repository";
import { getContextUserId } from "@/shared/utils/get-context-user-id";

@LambdaOutput(ListWorkspacesOutput)
export class ListWorkspacesHandler extends APIGatewayLambda<
  EmptyBody,
  ListWorkspacesOutput
> {
  async handle() {
    const userId = getContextUserId();

    const memberships = await WorkspaceMemberRepository.listByUser(userId);

    const items = await Promise.all(
      memberships.map((membership) =>
        WorkspaceRepository.get(new Workspace({ id: membership.workspaceId })),
      ),
    );

    return { items };
  }
}
