import { CloudWatchAlarmMessage } from "../../../models/cloudwatch-alarm-message";
import { LambdaInAlarm } from "../../../models/lambda-in-alarm";
import {
  DiscordEmbed,
  publishNotification,
} from "../../notification/publish-notification";

const region = process.env.AWS_REGION || "";
const color = 14427686;

export const sendLambdaInAlarmsNotification = async (
  alarm: CloudWatchAlarmMessage,
  lambdaInAlarms: LambdaInAlarm[],
  tries: number,
) => {
  const embeds: DiscordEmbed[] = [];

  const filteredLambdasInAlarm = lambdaInAlarms.filter(
    (l) => l.errorLogs.length && l.errorLogs.some((l) => l.date),
  );

  embeds.push({
    title: `:warning: AWS/Lambda Errors In Alarm (${tries}) [${process.env.RAW_APPLICATION_NAME}]`,
    url: `https://${region}.console.aws.amazon.com/cloudwatch/home?region=${region}#alarmsV2:alarm/${encodeURIComponent(
      alarm.AlarmName,
    )}`,
    // timestamp: alarm.StateChangeTime,
    color,
    description:
      filteredLambdasInAlarm.length === 0
        ? lambdaInAlarms.length === 0
          ? "No lambdas in alarm..."
          : `No lambda with error logs in alarm... ${
              lambdaInAlarms.length
            } lambda found in error but 0 error in logs\n\n${lambdaInAlarms
              .map(
                (lambda) =>
                  `• [${lambda.functionDescription || lambda.functionName}](${
                    lambda.lambdaUrl
                  })`,
              )
              .join("\n")}`
        : filteredLambdasInAlarm.length === 1
          ? "1 lambda in alarm"
          : `${filteredLambdasInAlarm.length} lambdas in alarm`,
  });

  for (const lambdaInAlarm of filteredLambdasInAlarm) {
    const errorLogs = lambdaInAlarm.errorLogs
      .filter((el) => el.date)
      .sort(
        (el1, el2) => el2.date?.getTime() ?? 0 - (el1.date?.getTime() ?? 0),
      );

    let description = "";
    for (const errorLog of errorLogs) {
      if (!errorLog.date) {
        continue;
      }
      description += `**[${errorLog.date.toISOString()}](${
        errorLog.logsUrl
      })**\n`;
      if (errorLog.json) {
        description += `\`\`\`${JSON.stringify(
          errorLog.message,
          null,
          2,
        )}\`\`\`\n`;
      } else {
        description += `\`\`\`${errorLog.message}\`\`\`\n`;
      }
    }
    embeds.push({
      title: lambdaInAlarm.functionDescription || lambdaInAlarm.functionName,
      url: lambdaInAlarm.lambdaUrl,
      timestamp: lambdaInAlarm.datapointsTimestamp.toISOString(),
      color,
      description,
    });
  }
  await publishNotification(embeds);
};
