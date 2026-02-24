import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { WebsiteAdminOutput } from "@/service-websites/dtos/website-admin-output";
import { Website } from "@/service-websites/models/website";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(WebsiteAdminOutput)
export class GetWebsiteAdminHandler extends APIGatewayLambda<
  EmptyBody,
  WebsiteAdminOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { websiteId } = parameters.pathParameters;

    return WebsiteRepository.get(new Website({ id: websiteId }));
  }
}
