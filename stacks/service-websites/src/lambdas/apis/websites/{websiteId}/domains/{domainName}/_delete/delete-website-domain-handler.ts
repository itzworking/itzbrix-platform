import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { WebsiteDomain } from "@/service-websites/models/website-domain";
import { WebsiteDomainRepository } from "@/service-websites/repositories/website-domain-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

export class DeleteWebsiteDomainHandler extends APIGatewayLambda<
  EmptyBody,
  void
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId, domainName } = parameters.pathParameters;

    await validateWebsiteAccess(websiteId);

    await WebsiteDomainRepository.delete(
      new WebsiteDomain({ websiteId, domainName }),
    );
  }
}
