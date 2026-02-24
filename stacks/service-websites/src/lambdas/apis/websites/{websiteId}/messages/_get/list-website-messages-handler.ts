import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWebsiteMessagesOutput } from "@/service-websites/dtos/list-website-messages-output";
import { WebsiteMessageRepository } from "@/service-websites/repositories/website-message-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaOutput(ListWebsiteMessagesOutput)
export class ListWebsiteMessagesHandler extends APIGatewayLambda<
  EmptyBody,
  ListWebsiteMessagesOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId } = parameters.pathParameters;

    await validateWebsiteAccess(websiteId);

    const items = await WebsiteMessageRepository.listByWebsite(websiteId);

    return { items };
  }
}
