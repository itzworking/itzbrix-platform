import { SendEmailCommand, SendEmailCommandInput } from "@aws-sdk/client-ses";
import { logger } from "@itzworking/powertools";

import { ses } from "./ses";

export const sendSesEmail = async (input: SendEmailCommandInput) => {
  logger.debug({
    message: "send ses SendEmailCommand",
    awsService: "ses",
    action: "SendEmailCommand",
    input,
  });
  try {
    return ses.send(new SendEmailCommand(input));
  } catch (error) {
    logger.error({
      message: "send ses SendEmailCommand",
      awsService: "ses",
      action: "SendEmailCommand",
      input,
      error,
    });
    throw error;
  }
};
