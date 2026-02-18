import {
  GetTemplateCommand,
  GetTemplateCommandInput,
} from "@aws-sdk/client-ses";
import { logger } from "@itzworking/powertools";

import { ses } from "./ses";

export const getSesTemplate = async (input: GetTemplateCommandInput) => {
  logger.debug({
    message: "send ses GetTemplateCommand",
    awsService: "ses",
    action: "GetTemplateCommand",
    input,
  });
  try {
    return ses.send(new GetTemplateCommand(input));
  } catch (error) {
    logger.error({
      message: "send ses GetTemplateCommand",
      awsService: "ses",
      action: "GetTemplateCommand",
      input,
      error,
    });
    throw error;
  }
};
