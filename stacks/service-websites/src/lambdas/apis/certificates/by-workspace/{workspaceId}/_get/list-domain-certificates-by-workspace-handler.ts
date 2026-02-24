import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaOutput,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListDomainCertificatesOutput } from "@/service-websites/dtos/list-domain-certificates-output";
import { DomainCertificateRepository } from "@/service-websites/repositories/domain-certificate-repository";
import { validateWorkspaceAccess } from "@/service-workspaces/services/validate-workspace-access";

@LambdaOutput(ListDomainCertificatesOutput)
export class ListDomainCertificatesByWorkspaceHandler extends APIGatewayLambda<
  EmptyBody,
  ListDomainCertificatesOutput
> {
  async handle(_body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const { workspaceId } = parameters.pathParameters;

    await validateWorkspaceAccess(workspaceId);

    const items =
      await DomainCertificateRepository.listByWorkspace(workspaceId);

    return { items };
  }
}
