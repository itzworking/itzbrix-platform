import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";

import { CreateWebsiteDomainInput } from "@/service-websites/dtos/create-website-domain-input";
import { WebsiteDomainOutput } from "@/service-websites/dtos/website-domain-output";
import { WebsiteDomain } from "@/service-websites/models/website-domain";
import { WebsiteDomainRepository } from "@/service-websites/repositories/website-domain-repository";
import { resolveOrCreateCertificate } from "@/service-websites/services/resolve-or-create-certificate";
import { validateWebsiteAccess } from "@/service-websites/services/validate-website-access";

@LambdaInput(CreateWebsiteDomainInput)
@LambdaOutput(WebsiteDomainOutput)
export class CreateWebsiteDomainHandler extends APIGatewayLambda<
  CreateWebsiteDomainInput,
  WebsiteDomainOutput
> {
  async handle(
    body: CreateWebsiteDomainInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const { websiteId } = parameters.pathParameters;

    const website = await validateWebsiteAccess(websiteId);

    const certificate = await resolveOrCreateCertificate(
      website.workspaceId,
      body.domainName,
    );

    const domain = new WebsiteDomain({
      ...body,
      websiteId,
      isPrimary: body.isPrimary ?? false,
      status: "PENDING",
      certificateId: certificate.id,
    });

    await WebsiteDomainRepository.insert(domain);

    return domain;
  }
}
