import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody, NotFoundError } from "@itzworking/powertools";

import { BlueprintOutput } from "@/service-websites/dtos/blueprint-output";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(BlueprintOutput)
export class GetBlueprintHandler extends APIGatewayLambda<
  EmptyBody,
  BlueprintOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { blueprintId } = parameters.pathParameters;

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: blueprintId }),
    );

    if (!blueprint.workspaceId) {
      throw new NotFoundError("Blueprint not found");
    }

    if (blueprint.workspaceId !== "public") {
      await validateWorkspaceAccess(blueprint.workspaceId);
    }

    return blueprint;
  }
}
