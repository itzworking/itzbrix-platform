import {
  APIGatewayLambda,
  LambdaInput,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { BadRequestError } from "@itzworking/powertools";

import { CreateDomainCertificateInput } from "@/service-websites/dtos/create-domain-certificate-input";
import { DomainCertificateOutput } from "@/service-websites/dtos/domain-certificate-output";
import { resolveOrCreateCertificate } from "@/service-websites/services/resolve-or-create-certificate";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaInput(CreateDomainCertificateInput)
@LambdaOutput(DomainCertificateOutput)
export class CreateDomainCertificateHandler extends APIGatewayLambda<
  CreateDomainCertificateInput,
  DomainCertificateOutput
> {
  async handle(body: CreateDomainCertificateInput) {
    if (!body.domainName.startsWith("*.")) {
      throw new BadRequestError(
        "Only wildcard certificates can be created directly. Exact certificates are created automatically when adding a domain.",
      );
    }

    await validateWorkspaceAccess(body.workspaceId);

    return resolveOrCreateCertificate(body.workspaceId, body.domainName);
  }
}
