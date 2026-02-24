import {
  APIGatewayLambda,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWebsiteDomainsAdminOutput } from "@/service-websites/dtos/list-website-domains-admin-output";
import { WebsiteDomainRepository } from "@/service-websites/repositories/website-domain-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(ListWebsiteDomainsAdminOutput)
export class ListAllDomainsAdminHandler extends APIGatewayLambda<
  EmptyBody,
  ListWebsiteDomainsAdminOutput
> {
  async handle() {
    const items = await WebsiteDomainRepository.listAll();

    return { items };
  }
}
