import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { DomainCertificate } from "@/service-websites/models/domain-certificate";
import { DomainCertificateRepository } from "@/service-websites/repositories/domain-certificate-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

export class DeleteDomainCertificateHandler extends APIGatewayLambda<
  EmptyBody,
  void
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { certificateId } = parameters.pathParameters;

    const certificate = await DomainCertificateRepository.get(
      new DomainCertificate({ id: certificateId }),
    );

    await validateWorkspaceAccess(certificate.workspaceId);

    await DomainCertificateRepository.delete(certificate);
  }
}
