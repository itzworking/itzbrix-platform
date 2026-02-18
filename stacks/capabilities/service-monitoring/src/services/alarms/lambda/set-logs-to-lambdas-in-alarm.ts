import { logger } from "@itzworking/powertools";

import { LambdaInAlarm } from "../../../models/lambda-in-alarm";
import { describeLogStreams } from "../../clients/cloudwatch-logs/describe-log-streams";
import { getLogEvents } from "../../clients/cloudwatch-logs/get-log-events";

export const setLogsToLambdasInAlarm = async (
  lambdasInAlarm: LambdaInAlarm[],
  period: number,
) => {
  for (const lambda of lambdasInAlarm) {
    const logStreamsResponse = await describeLogStreams({
      logGroupName: lambda.logGroupName,
      orderBy: "LastEventTime",
      descending: true,
    });

    if (!logStreamsResponse.logStreams) {
      continue;
    }

    for (const logStream of logStreamsResponse.logStreams) {
      if (lambda.errorLogs.length > 2 && lambda.hasMoreLogs) {
        break;
      }

      if (
        !logStream.firstEventTimestamp ||
        !logStream.lastEventTimestamp ||
        !logStream.logStreamName
      ) {
        logger.warn("Log stream is missing required properties", { logStream });
        continue;
      }
      const firstEventDateWithBuffer = new Date(
        logStream.firstEventTimestamp - period * 1000,
      );
      firstEventDateWithBuffer.setMinutes(
        firstEventDateWithBuffer.getMinutes() - 2,
      ); // Buffer for the metric to be available
      const lastEventDateWithBuffer = new Date(
        logStream.lastEventTimestamp + period * 1000,
      );
      const lambdaAlarmDate = lambda.datapointsTimestamp;
      if (
        firstEventDateWithBuffer >= lambdaAlarmDate ||
        lambdaAlarmDate >= lastEventDateWithBuffer
      ) {
        // Not in the time range of the alarm
        continue;
      }

      const logEventsResponse = await getLogEvents({
        logGroupName: lambda.logGroupName,
        logStreamName: logStream.logStreamName,
        startTime: firstEventDateWithBuffer.getTime(),
        endTime: lastEventDateWithBuffer.getTime(),
      });

      for (const event of logEventsResponse.events || []) {
        if (!event.message) {
          continue;
        }

        const hasInvokeError =
          event.message.includes("ERROR") &&
          event.message.includes("Invoke Error");
        const hasReportError =
          event.message.startsWith("REPORT") &&
          event.message.includes("Status: error");
        if (!hasInvokeError && !hasReportError) {
          continue;
        }

        if (lambda.errorLogs.length > 2) {
          lambda.hasMoreLogs = true;
        } else if (hasInvokeError) {
          const message = event.message.split("Invoke Error")[1].trim();
          try {
            lambda.errorLogs.push({
              logsUrl: `${lambda.logGroupUrl}/log-events/${encodeURIComponent(
                encodeURIComponent(logStream.logStreamName),
              )}`,
              date: event.timestamp ? new Date(event.timestamp) : undefined,
              message: JSON.parse(message),
              json: true,
            });
          } catch {
            lambda.errorLogs.push({
              logsUrl: `${lambda.logGroupUrl}/log-events/${encodeURIComponent(
                encodeURIComponent(logStream.logStreamName),
              )}`,
              date: event.timestamp ? new Date(event.timestamp) : undefined,
              message,
              json: false,
            });
          }
        } else if (hasReportError) {
          lambda.errorLogs.push({
            logsUrl: `${lambda.logGroupUrl}/log-events/${encodeURIComponent(
              encodeURIComponent(logStream.logStreamName),
            )}`,
            date: event.timestamp ? new Date(event.timestamp) : undefined,
            message: event.message
              .replace("REPORT", "REPORT\t")
              .split("\t")
              .map((field) => field.trim())
              .join("\n"),
            json: false,
          });
        }
        break;
      }
    }
  }
};
