import {
  GetMetricStatisticsCommand,
  GetMetricStatisticsCommandInput,
} from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const getCloudwatchMetricStatistics = async (
  params: GetMetricStatisticsCommandInput,
) => {
  logger.debug({
    message: "send cloudwatch GetMetricStatisticsCommand",
    awsService: "cloudwatch",
    action: "GetMetricStatisticsCommand",
    params,
  });
  try {
    return cloudwatch.send(new GetMetricStatisticsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatch GetMetricStatisticsCommand",
      awsService: "cloudwatch",
      action: "GetMetricStatisticsCommand",
      params,
      error,
    });
    throw error;
  }
};
