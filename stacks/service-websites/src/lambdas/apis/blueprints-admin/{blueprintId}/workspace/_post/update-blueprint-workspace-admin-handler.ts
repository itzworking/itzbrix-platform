import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";

import { BlueprintAdminOutput } from "@/service-websites/dtos/blueprint-admin-output";
import { UpdateBlueprintWorkspaceInput } from "@/service-websites/dtos/update-blueprint-workspace-input";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaInput(UpdateBlueprintWorkspaceInput)
@LambdaOutput(BlueprintAdminOutput)
export class UpdateBlueprintWorkspaceAdminHandler extends APIGatewayLambda<
  UpdateBlueprintWorkspaceInput,
  BlueprintAdminOutput
> {
  async handle(
    body: UpdateBlueprintWorkspaceInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { blueprintId } = parameters.pathParameters;

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: blueprintId }),
    );

    blueprint.workspaceId = body.workspaceId;

    await BlueprintRepository.update(blueprint, {
      attributes: ["workspaceId"],
    });

    return blueprint;
  }
}
