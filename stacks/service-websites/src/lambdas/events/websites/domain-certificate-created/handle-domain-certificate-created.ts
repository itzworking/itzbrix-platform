import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { logger } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { DynamodbEventDetail } from "@/service-events-dispatcher/models/dynamodb-event-detail";
import { DomainCertificate } from "@/service-websites/models/domain-certificate";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<DynamodbEventDetail<DomainCertificate>>
>;

export class HandleDomainCertificateCreated extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const certificate = body.detail.data.newImage;

    logger.info("Domain certificate created", {
      certificateId: certificate?.id,
      domainName: certificate?.domainName,
    });

    // TODO: Request ACM certificate, store certificateArn and validation CNAME records
  }
}
