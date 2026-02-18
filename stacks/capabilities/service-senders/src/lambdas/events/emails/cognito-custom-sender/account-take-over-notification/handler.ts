import { EventLambda } from "@itzworking/base-lambda";
import { ApplicationEventDetail } from "@itzworking/events-manager";
import { logger, UnexpectedError } from "@itzworking/powertools";
import { EventBridgeEvent } from "aws-lambda";

import { CognitoCustomSenderEventDetail } from "../cognito-custom-sender-event-detail";

type InputBody = EventBridgeEvent<
  string,
  ApplicationEventDetail<CognitoCustomSenderEventDetail>
>;

class HandleCognitoCustomSenderAccountTakeOverNotificationEmailLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    const eventDetailData = body.detail.data;
    const userEmail = eventDetailData.request.userAttributes?.email;
    if (!userEmail) {
      throw new UnexpectedError("Missing user email");
    }

    // const userLocale = eventDetailData.request.userAttributes?.locale;
    logger.info("Email Not Implemented", { body });
    throw new Error("Not Implemented");
  }
}

export const handler =
  HandleCognitoCustomSenderAccountTakeOverNotificationEmailLambda.toHandler();
