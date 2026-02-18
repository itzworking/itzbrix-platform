import { logger } from "@itzworking/powertools";

import {
  ALARM_PREFIX,
  CREATED_BY_ALARM_TAG,
} from "../../../../models/alarm-constants";
import { putMetricAlarm } from "../../../clients/cloudwatch/put-metric-alarm";

import { checkExistingAlarm } from "./check-existing-alarm";

const snsTopicArn = process.env.SNS_TOPIC_ARN || "";

export const createAlarms = async (params: {
  existingApiNames: string[];
  existingAlarms: string[];
}) => {
  if (!params.existingApiNames.length) {
    logger.info("No APIs found");
    return;
  }

  for (const apiName of params.existingApiNames) {
    const alarmName = `${ALARM_PREFIX}${apiName}`;

    try {
      const alarmExists = await checkExistingAlarm(alarmName);

      if (alarmExists) {
        logger.info({
          message: "Alarm already exists, skipping creation",
          apiName,
          alarmName,
        });
        continue;
      }

      await putMetricAlarm({
        AlarmName: alarmName,
        AlarmDescription: `Monitor 5xx errors for API Gateway ${apiName}`,
        MetricName: "5XXError",
        Namespace: "AWS/ApiGateway",
        Dimensions: [
          {
            Name: "ApiName",
            Value: apiName,
          },
          {
            Name: "Stage",
            Value: "prod",
          },
        ],
        Period: 900,
        EvaluationPeriods: 1,
        Threshold: 0,
        ComparisonOperator: "GreaterThanThreshold",
        Statistic: "Sum",
        TreatMissingData: "notBreaching",
        AlarmActions: [snsTopicArn],
        Tags: [
          {
            Key: "CreatedBy",
            Value: CREATED_BY_ALARM_TAG,
          },
        ],
      });

      logger.info({
        message: "Created new alarm for API Gateway",
        apiName,
        alarmName,
      });

      await new Promise((r) => setTimeout(r, 1000)); // Wait for 1 second to avoid throttling
    } catch (error) {
      logger.error({
        message: "Failed to create/update alarm",
        apiName,
        error,
      });
    }
  }
};
