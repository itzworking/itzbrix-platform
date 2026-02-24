import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

export class DeleteWebsiteHandler extends APIGatewayLambda<EmptyBody, void> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId } = parameters.pathParameters;

    const website = await validateWebsiteAccess(websiteId);

    await WebsiteRepository.delete(website);
  }
}
