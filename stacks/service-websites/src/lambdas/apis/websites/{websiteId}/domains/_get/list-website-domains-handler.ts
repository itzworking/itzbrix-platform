import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWebsiteDomainsOutput } from "@/service-websites/dtos/list-website-domains-output";
import { WebsiteDomainRepository } from "@/service-websites/repositories/website-domain-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaOutput(ListWebsiteDomainsOutput)
export class ListWebsiteDomainsHandler extends APIGatewayLambda<
  EmptyBody,
  ListWebsiteDomainsOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId } = parameters.pathParameters;

    await validateWebsiteAccess(websiteId);

    const items = await WebsiteDomainRepository.listByWebsite(websiteId);

    return { items };
  }
}
