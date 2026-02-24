import {
  APIGatewayLambda,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWebsitesAdminOutput } from "@/service-websites/dtos/list-websites-admin-output";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(ListWebsitesAdminOutput)
export class ListAllWebsitesAdminHandler extends APIGatewayLambda<
  EmptyBody,
  ListWebsitesAdminOutput
> {
  async handle() {
    const items = await WebsiteRepository.listAll();

    return { items };
  }
}
