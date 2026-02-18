import {
  SendTemplatedEmailCommand,
  SendTemplatedEmailCommandInput,
} from "@aws-sdk/client-ses";
import { logger } from "@itzworking/powertools";

import { ses } from "./ses";

export const sendSesTemplatedEmail = async (
  input: SendTemplatedEmailCommandInput,
) => {
  logger.debug({
    message: "send ses SendTemplatedEmailCommand",
    awsService: "ses",
    action: "SendTemplatedEmailCommand",
    input,
  });
  try {
    return ses.send(new SendTemplatedEmailCommand(input));
  } catch (error) {
    logger.error({
      message: "send ses SendTemplatedEmailCommand",
      awsService: "ses",
      action: "SendTemplatedEmailCommand",
      input,
      error,
    });
    throw error;
  }
};
