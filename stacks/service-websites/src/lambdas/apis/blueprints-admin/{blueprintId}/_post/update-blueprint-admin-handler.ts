import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";

import { BlueprintAdminOutput } from "@/service-websites/dtos/blueprint-admin-output";
import { UpdateBlueprintInput } from "@/service-websites/dtos/update-blueprint-input";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaInput(UpdateBlueprintInput)
@LambdaOutput(BlueprintAdminOutput)
export class UpdateBlueprintAdminHandler extends APIGatewayLambda<
  UpdateBlueprintInput,
  BlueprintAdminOutput
> {
  async handle(
    body: UpdateBlueprintInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { blueprintId } = parameters.pathParameters;

    const blueprint = await BlueprintRepository.get(
      new Blueprint({ id: blueprintId }),
    );

    Object.assign(blueprint, body);

    await BlueprintRepository.update(blueprint, {
      attributes: ["name"],
    });

    return blueprint;
  }
}
