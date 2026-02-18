import { Metric } from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { listCloudwatchMetrics } from "./list-cloudwatch-metrics";

export const listAllCloudwatchMetricsByName = async (metricName: string) => {
  let nextToken: string | undefined;
  const metrics: Metric[] = [];

  do {
    const cloudwatchResponse = await listCloudwatchMetrics({
      MetricName: metricName,
      Namespace: "AWS/Lambda",
      Dimensions: [{ Name: "FunctionName" }],
      NextToken: nextToken,
    });
    if (cloudwatchResponse.Metrics) {
      metrics.push(...cloudwatchResponse.Metrics);
    }
    nextToken = cloudwatchResponse.NextToken;
  } while (nextToken);

  logger.info(`Found ${metrics.length} AWS/Lambda ${metricName} metrics`);

  return metrics;
};
