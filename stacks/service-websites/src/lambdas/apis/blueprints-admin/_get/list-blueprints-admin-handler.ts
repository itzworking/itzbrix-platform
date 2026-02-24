import {
  APIGatewayLambda,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListBlueprintsAdminOutput } from "@/service-websites/dtos/list-blueprints-admin-output";
import { BlueprintRepository } from "@/service-websites/repositories/blueprint-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(ListBlueprintsAdminOutput)
export class ListBlueprintsAdminHandler extends APIGatewayLambda<
  EmptyBody,
  ListBlueprintsAdminOutput
> {
  async handle() {
    const items = await BlueprintRepository.listAll();

    return { items };
  }
}
