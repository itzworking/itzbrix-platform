import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
  LambdaInput,
} from "@itzworking/base-lambda";
import { EmptyBody, logger } from "@itzworking/powertools";

import { CreateContactRequestInput } from "@/service-misc/dtos/create-contact-request-input";
import { ContactRequest } from "@/service-misc/models/contact-request";
import { ContactRequestRepository } from "@/service-misc/repositories/contact-request-repository";
import { publishContactNotification } from "@/service-misc/services/publish-contact-notification";

const ALLOWED_REFERERS = ["https://www.itzbrix.com", "http://localhost"];

const isValidReferer = (referer?: string): boolean => {
  if (!referer) return false;
  return ALLOWED_REFERERS.some((allowed) => referer.startsWith(allowed));
};

@LambdaInput(CreateContactRequestInput)
export class CreateContactRequestHandler extends APIGatewayLambda<
  CreateContactRequestInput,
  EmptyBody
> {
  async handle(
    body: CreateContactRequestInput,
    parameters: HandleAPIRequestParameters,
  ) {
    const referer = parameters.headers?.referer || parameters.headers?.Referer;

    if (!isValidReferer(referer)) {
      logger.info("Contact request rejected: invalid referer", { referer });
      return;
    }

    try {
      const contactRequest = new ContactRequest({
        ...body,
        referer,
      });

      await ContactRequestRepository.insert(contactRequest);
      logger.info("Contact request saved", { id: contactRequest.id });

      await publishContactNotification(contactRequest);
    } catch (error) {
      logger.error("Failed to process contact request", {
        error: error instanceof Error ? error.message : "unknown",
      });
    }
  }
}
