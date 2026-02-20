import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { WorkspaceOutput } from "@/service-workspaces/dtos/workspace-output";
import { Workspace } from "@/service-workspaces/models/workspace";
import { WorkspaceRepository } from "@/service-workspaces/repositories/workspace-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(WorkspaceOutput)
export class GetWorkspaceHandler extends APIGatewayLambda<
  EmptyBody,
  WorkspaceOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { workspaceId } = parameters.pathParameters;

    await validateWorkspaceAccess(workspaceId);

    return WorkspaceRepository.get(new Workspace({ id: workspaceId }));
  }
}
