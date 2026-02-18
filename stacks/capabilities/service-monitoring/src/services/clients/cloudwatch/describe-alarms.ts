import {
  DescribeAlarmsCommand,
  DescribeAlarmsCommandInput,
} from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const describeAlarms = async (params: DescribeAlarmsCommandInput) => {
  logger.debug({
    message: "send cloudwatch DescribeAlarmsCommand",
    awsService: "cloudwatch",
    action: "DescribeAlarmsCommand",
    params,
  });
  try {
    return cloudwatch.send(new DescribeAlarmsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatch DescribeAlarmsCommand",
      awsService: "cloudwatch",
      action: "DescribeAlarmsCommand",
      params,
      error,
    });
    throw error;
  }
};
