import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";

import { CreateWebsiteMessageInput } from "@/service-websites/dtos/create-website-message-input";
import { WebsiteMessageOutput } from "@/service-websites/dtos/website-message-output";
import { WebsiteMessage } from "@/service-websites/models/website-message";
import { WebsiteMessageRepository } from "@/service-websites/repositories/website-message-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaInput(CreateWebsiteMessageInput)
@LambdaOutput(WebsiteMessageOutput)
export class CreateWebsiteMessageHandler extends APIGatewayLambda<
  CreateWebsiteMessageInput,
  WebsiteMessageOutput
> {
  async handle(
    body: CreateWebsiteMessageInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { websiteId } = parameters.pathParameters;

    await validateWebsiteAccess(websiteId);

    const message = new WebsiteMessage({
      ...body,
      websiteId,
      role: "user",
      status: "PENDING",
    });

    await WebsiteMessageRepository.insert(message);

    return message;
  }
}
