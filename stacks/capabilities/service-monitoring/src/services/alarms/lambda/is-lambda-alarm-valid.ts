import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../models/cloudwatch-alarm-message";

export const isLambdaAlarmValid = (alarm: CloudWatchAlarmMessage) => {
  const errors = [];
  if (alarm.Trigger.Namespace !== "AWS/Lambda") {
    errors.push(
      "Current implementation doesn't support Namespace !== AWS/Lambda",
    );
  }
  if (alarm.Trigger.MetricName !== "Errors") {
    errors.push("Current implementation doesn't support MetricName !== Errors");
  }
  if (alarm.Trigger.EvaluationPeriods !== 1) {
    errors.push(
      "Current implementation doesn't support EvaluationPeriods !== 1",
    );
  }
  if (alarm.Trigger.ComparisonOperator !== "GreaterThanThreshold") {
    errors.push(
      "Current implementation doesn't support ComparisonOperator !== GreaterThanThreshold",
    );
  }
  if (alarm.Trigger.Statistic !== "SUM") {
    errors.push("Current implementation doesn't support Statistic !== SUM");
  }
  if (errors.length) {
    logger.error("Alarm configuration doesn't match handler implementation", {
      alarm,
      errors,
    });
    return false;
  }
  return true;
};
