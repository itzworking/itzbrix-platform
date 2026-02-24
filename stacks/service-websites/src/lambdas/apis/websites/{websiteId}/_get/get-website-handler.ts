import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { WebsiteOutput } from "@/service-websites/dtos/website-output";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaOutput(WebsiteOutput)
export class GetWebsiteHandler extends APIGatewayLambda<
  EmptyBody,
  WebsiteOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId } = parameters.pathParameters;

    return validateWebsiteAccess(websiteId);
  }
}
