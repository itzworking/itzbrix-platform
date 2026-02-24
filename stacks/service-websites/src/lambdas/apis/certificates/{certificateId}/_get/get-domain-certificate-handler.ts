import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { DomainCertificateOutput } from "@/service-websites/dtos/domain-certificate-output";
import { DomainCertificate } from "@/service-websites/models/domain-certificate";
import { DomainCertificateRepository } from "@/service-websites/repositories/domain-certificate-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(DomainCertificateOutput)
export class GetDomainCertificateHandler extends APIGatewayLambda<
  EmptyBody,
  DomainCertificateOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { certificateId } = parameters.pathParameters;

    const certificate = await DomainCertificateRepository.get(
      new DomainCertificate({ id: certificateId }),
    );

    await validateWorkspaceAccess(certificate.workspaceId);

    return certificate;
  }
}
