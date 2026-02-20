import {
  APIGatewayLambda,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWorkspacesAdminOutput } from "@/service-workspaces/dtos/list-workspaces-admin-output";
import { WorkspaceRepository } from "@/service-workspaces/repositories/workspace-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(ListWorkspacesAdminOutput)
export class ListAllWorkspacesAdminHandler extends APIGatewayLambda<
  EmptyBody,
  ListWorkspacesAdminOutput
> {
  async handle() {
    const items = await WorkspaceRepository.listAll();
    return { items };
  }
}
