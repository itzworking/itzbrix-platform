import { Metric } from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../models/cloudwatch-alarm-message";
import { LambdaInAlarm } from "../../../models/lambda-in-alarm";
import { getCloudwatchMetricStatistics } from "../../clients/cloudwatch/get-cloudwatch-metric-statistics";
import { getFunction } from "../../clients/lambda/get-function";

const region = process.env.AWS_REGION || "";

export const getLambdasInAlarmFromMetrics = async (
  alarm: CloudWatchAlarmMessage,
  metrics: Metric[],
): Promise<LambdaInAlarm[]> => {
  const lambdasInAlarm: LambdaInAlarm[] = [];

  for (const metric of metrics) {
    const dimensions = metric.Dimensions?.filter(
      (d) => d.Name === "FunctionName",
    );
    if (!metric.MetricName || !metric.Namespace || !dimensions?.length) {
      logger.warn("Metric is missing required properties", { metric });
      continue;
    }
    const functionName = dimensions?.[0].Value || "";

    const stateChangeTime = new Date(alarm.StateChangeTime);
    const period = alarm.Trigger.Period; // seconds

    const startTime = new Date(stateChangeTime.getTime() - period * 1000);
    const endTime = new Date(stateChangeTime.getTime() + period * 1000);

    const statistics = await getCloudwatchMetricStatistics({
      Namespace: metric.Namespace,
      MetricName: metric.MetricName,
      Dimensions: dimensions,
      StartTime: startTime,
      EndTime: endTime,
      Period: period,
      Statistics: ["Sum"],
    });
    if (!statistics.Datapoints?.length) {
      // No datapoints found (the lambda has no error), continue to next metric
      continue;
    }
    for (const datapoints of statistics.Datapoints) {
      if (!datapoints.Timestamp) {
        continue;
      }
      datapoints.Timestamp = new Date(datapoints.Timestamp);
      if (datapoints.Sum && datapoints.Sum > alarm.Trigger.Threshold) {
        const alreadyReported = lambdasInAlarm.find(
          (l) => l.functionName === functionName,
        );
        if (!alreadyReported) {
          const functionDetails = await getFunction({
            FunctionName: functionName,
          });
          const logGroupName =
            functionDetails.Configuration?.LoggingConfig?.LogGroup;
          lambdasInAlarm.push({
            functionName,
            functionDescription:
              functionDetails.Configuration?.Description || "",
            lambdaUrl: `https://${region}.console.aws.amazon.com/lambda/home?region=${region}#/functions/${functionName}?tab=monitoring`,
            metricName: metric.MetricName,
            sum: datapoints.Sum,
            datapointsTimestamp: datapoints.Timestamp,
            logGroupName: logGroupName || "",
            logGroupUrl: logGroupName
              ? `https://${region}.console.aws.amazon.com/cloudwatch/home?region=${region}#logsV2:log-groups/log-group/${encodeURIComponent(
                  encodeURIComponent(logGroupName),
                )}`
              : "",
            errorLogs: [],
            hasMoreLogs: false,
          });
        } else if (
          datapoints.Timestamp &&
          datapoints.Timestamp > alreadyReported.datapointsTimestamp
        ) {
          // Always update the timestamp to the latest error
          alreadyReported.datapointsTimestamp = datapoints.Timestamp;
          alreadyReported.sum = datapoints.Sum;
        }
      }
    }
  }

  if (!lambdasInAlarm.length) {
    logger.warn(
      "No lambda in alarm found, please check the alarm configuration",
    );
  } else {
    logger.info(`Found ${lambdasInAlarm.length} lambdas in alarm`);
  }

  return lambdasInAlarm;
};
