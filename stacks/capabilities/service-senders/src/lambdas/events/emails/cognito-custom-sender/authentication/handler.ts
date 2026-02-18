import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { UnexpectedError } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { sendEmail } from "../../../../../services/emails/send-email";
import { CognitoCustomSenderEventDetail } from "../cognito-custom-sender-event-detail";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<CognitoCustomSenderEventDetail>
>;

class HandleCognitoCustomSenderAuthenticationEmailLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const eventDetailData = body.detail.data;
    const userEmail = eventDetailData.request.userAttributes?.email;
    if (!userEmail) {
      throw new UnexpectedError("Missing user email");
    }

    const userLocale = eventDetailData.request.userAttributes?.locale;
    const templateData = {
      code: eventDetailData.request.plainTextCode,
    };

    await sendEmail({
      to: userEmail,
      templateName: "auth/authentication-code",
      templateData,
      language: userLocale,
      receiverUserId:
        eventDetailData.request.userAttributes?.["preferred_username"],
    });
  }
}

export const handler =
  HandleCognitoCustomSenderAuthenticationEmailLambda.toHandler();
