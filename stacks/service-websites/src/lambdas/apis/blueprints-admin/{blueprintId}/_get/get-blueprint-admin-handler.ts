import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { BlueprintAdminOutput } from "@/service-websites/dtos/blueprint-admin-output";
import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(BlueprintAdminOutput)
export class GetBlueprintAdminHandler extends APIGatewayLambda<
  EmptyBody,
  BlueprintAdminOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { blueprintId } = parameters.pathParameters;

    return BlueprintRepository.get(new Blueprint({ id: blueprintId }));
  }
}
