import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";

import { BlueprintAdminOutput } from "@/service-websites/dtos/blueprint-admin-output";
import { UpdateBlueprintConfigurationInput } from "@/service-websites/dtos/update-blueprint-configuration-input";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaInput(UpdateBlueprintConfigurationInput)
@LambdaOutput(BlueprintAdminOutput)
export class UpdateBlueprintConfigurationAdminHandler extends APIGatewayLambda<
  UpdateBlueprintConfigurationInput,
  BlueprintAdminOutput
> {
  async handle(
    body: UpdateBlueprintConfigurationInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { blueprintId } = parameters.pathParameters;

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: blueprintId }),
    );

    blueprint.configuration = body.configuration;

    await BlueprintRepository.update(blueprint, {
      attributes: ["configuration"],
    });

    return blueprint;
  }
}
