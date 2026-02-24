import {
  APIGatewayLambda,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { BadRequestError } from "@itzworking/powertools";

import { CreateWebsiteInput } from "@/service-websites/dtos/create-website-input";
import { WebsiteOutput } from "@/service-websites/dtos/website-output";
import { Website } from "@/service-websites/models/website";
import { WebsiteRepository } from "@/service-websites/repositories/website-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaInput(CreateWebsiteInput)
@LambdaOutput(WebsiteOutput)
export class CreateWebsiteHandler extends APIGatewayLambda<
  CreateWebsiteInput,
  WebsiteOutput
> {
  async handle(body: CreateWebsiteInput) {
    const { workspace } = await validateWorkspaceAccess(body.workspaceId);

    const blueprintId = body.blueprintId || workspace.defaultBlueprintId;
    if (!blueprintId) {
      throw new BadRequestError(
        "No blueprint specified and workspace has no default blueprint configured",
      );
    }

    const website = new Website({
      ...body,
      blueprintId,
      generationStatus: "REQUESTED",
    });

    await WebsiteRepository.insert(website);

    return website;
  }
}
