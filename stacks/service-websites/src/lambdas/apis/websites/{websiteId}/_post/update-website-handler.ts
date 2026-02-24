import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";

import { UpdateWebsiteInput } from "@/service-websites/dtos/update-website-input";
import { WebsiteOutput } from "@/service-websites/dtos/website-output";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaInput(UpdateWebsiteInput)
@LambdaOutput(WebsiteOutput)
export class UpdateWebsiteHandler extends APIGatewayLambda<
  UpdateWebsiteInput,
  WebsiteOutput
> {
  async handle(
    body: UpdateWebsiteInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { websiteId } = parameters.pathParameters;

    const website = await validateWebsiteAccess(websiteId);

    Object.assign(website, body);

    await WebsiteRepository.update(website, {
      attributes: ["name", "description"],
    });

    return website;
  }
}
