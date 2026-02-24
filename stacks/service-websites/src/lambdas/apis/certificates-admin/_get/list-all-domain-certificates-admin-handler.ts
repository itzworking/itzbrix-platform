import {
  APIGatewayLambda,
  LambdaOutput,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { ListDomainCertificatesAdminOutput } from "@/service-websites/dtos/list-domain-certificates-admin-output";
import { DomainCertificateRepository } from "@/service-websites/repositories/domain-certificate-repository";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";

@RequiresCognitoGroups(CognitoGroup.MASTER)
@LambdaOutput(ListDomainCertificatesAdminOutput)
export class ListAllDomainCertificatesAdminHandler extends APIGatewayLambda<
  EmptyBody,
  ListDomainCertificatesAdminOutput
> {
  async handle() {
    const items = await DomainCertificateRepository.listAll();

    return { items };
  }
}
