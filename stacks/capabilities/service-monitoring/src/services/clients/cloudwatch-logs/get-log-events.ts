import {
  GetLogEventsCommand,
  GetLogEventsCommandInput,
} from "@aws-sdk/client-cloudwatch-logs";
import { logger } from "@itzworking/powertools";

import { cloudwatchLogs } from "./cloudwatch-logs";

export const getLogEvents = async (params: GetLogEventsCommandInput) => {
  logger.debug({
    message: "send cloudwatchLogs GetLogEventsCommand",
    awsService: "cloudwatch",
    action: "GetLogEventsCommand",
    params,
  });
  try {
    return cloudwatchLogs.send(new GetLogEventsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatchLogs GetLogEventsCommand",
      awsService: "cloudwatch",
      action: "GetLogEventsCommand",
      params,
      error,
    });
    throw error;
  }
};
