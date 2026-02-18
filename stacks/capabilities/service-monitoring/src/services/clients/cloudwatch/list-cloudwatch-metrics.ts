import {
  ListMetricsCommand,
  ListMetricsCommandInput,
} from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const listCloudwatchMetrics = async (
  params: ListMetricsCommandInput,
) => {
  logger.debug({
    message: "send cloudwatch ListMetricsCommand",
    awsService: "cloudwatch",
    action: "ListMetricsCommand",
    params,
  });
  try {
    return cloudwatch.send(new ListMetricsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatch ListMetricsCommand",
      awsService: "cloudwatch",
      action: "ListMetricsCommand",
      params,
      error,
    });
    throw error;
  }
};
