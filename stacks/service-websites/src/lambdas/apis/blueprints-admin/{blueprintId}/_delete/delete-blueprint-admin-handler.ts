import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { Blueprint } from "@/service-websites/models/blueprint";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
export class DeleteBlueprintAdminHandler extends APIGatewayLambda<
  EmptyBody,
  void
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { blueprintId } = parameters.pathParameters;

    await BlueprintRepository.delete(new Blueprint({ id: blueprintId }));
  }
}
