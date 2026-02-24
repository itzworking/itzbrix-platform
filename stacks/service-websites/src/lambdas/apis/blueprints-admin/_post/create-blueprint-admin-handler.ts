import {
  APIGatewayLambda,
  LambdaInput,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";

import { BlueprintAdminOutput } from "@/service-websites/dtos/blueprint-admin-output";
import { CreateBlueprintInput } from "@/service-websites/dtos/create-blueprint-input";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaInput(CreateBlueprintInput)
@LambdaOutput(BlueprintAdminOutput)
export class CreateBlueprintAdminHandler extends APIGatewayLambda<
  CreateBlueprintInput,
  BlueprintAdminOutput
> {
  async handle(body: CreateBlueprintInput) {
    const blueprint = new Blueprint({ ...body });

    await BlueprintRepository.insert(blueprint);

    return blueprint;
  }
}
