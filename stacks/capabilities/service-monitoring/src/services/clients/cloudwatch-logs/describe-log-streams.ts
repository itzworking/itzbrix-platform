import {
  DescribeLogStreamsCommand,
  DescribeLogStreamsCommandInput,
} from "@aws-sdk/client-cloudwatch-logs";
import { logger } from "@itzworking/powertools";

import { cloudwatchLogs } from "./cloudwatch-logs";

export const describeLogStreams = async (
  params: DescribeLogStreamsCommandInput,
) => {
  logger.debug({
    message: "send cloudwatchLogs DescribeLogStreamsCommand",
    awsService: "cloudwatch",
    action: "DescribeLogStreamsCommand",
    params,
  });
  try {
    return cloudwatchLogs.send(new DescribeLogStreamsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatchLogs DescribeLogStreamsCommand",
      awsService: "cloudwatch",
      action: "DescribeLogStreamsCommand",
      params,
      error,
    });
    throw error;
  }
};
