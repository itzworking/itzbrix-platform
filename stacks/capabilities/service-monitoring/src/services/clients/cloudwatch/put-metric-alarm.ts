import {
  PutMetricAlarmCommand,
  PutMetricAlarmCommandInput,
} from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const putMetricAlarm = async (params: PutMetricAlarmCommandInput) => {
  logger.debug({
    message: "send cloudwatch PutMetricAlarmCommand",
    awsService: "cloudwatch",
    action: "PutMetricAlarmCommand",
    params,
  });
  try {
    return cloudwatch.send(new PutMetricAlarmCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatch PutMetricAlarmCommand",
      awsService: "cloudwatch",
      action: "PutMetricAlarmCommand",
      params,
      error,
    });
    throw error;
  }
};
