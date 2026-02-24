import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListBlueprintsOutput } from "@/service-websites/dtos/list-blueprints-output";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(ListBlueprintsOutput)
export class ListBlueprintsByWorkspaceHandler extends APIGatewayLambda<
  EmptyBody,
  ListBlueprintsOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { workspaceId } = parameters.pathParameters;

    await validateWorkspaceAccess(workspaceId);

    const [workspaceBlueprints, publicBlueprints] = await Promise.all([
      BlueprintRepository.listByWorkspace(workspaceId),
      BlueprintRepository.listPublic(),
    ]);

    return { items: [...publicBlueprints, ...workspaceBlueprints] };
  }
}
