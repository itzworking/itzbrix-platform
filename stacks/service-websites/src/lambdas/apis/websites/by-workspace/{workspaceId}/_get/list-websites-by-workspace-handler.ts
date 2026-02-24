import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListWebsitesOutput } from "@/service-websites/dtos/list-websites-output";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(ListWebsitesOutput)
export class ListWebsitesByWorkspaceHandler extends APIGatewayLambda<
  EmptyBody,
  ListWebsitesOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { workspaceId } = parameters.pathParameters;

    await validateWorkspaceAccess(workspaceId);

    const items = await WebsiteRepository.listByWorkspace(workspaceId);

    return { items };
  }
}
