import { EventLambda } from "@itzworking/base-lambda";
import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../../../models/cloudwatch-alarm-message";
import {
  publishNotification,
  DiscordEmbed,
} from "../../../../../services/notification/publish-notification";

type InputBody = CloudWatchAlarmMessage;

class HandleSESAlarmLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    logger.info("SES alarm received", { alarm: body });

    const region = body.Region || "us-east-1";
    const metricName = body.Trigger?.MetricName || "Unknown";
    const threshold = body.Trigger?.Threshold || 0;

    // Determine alarm type and appropriate messaging
    const isBounceAlarm = metricName.toLowerCase().includes("bounce");
    const isComplaintAlarm = metricName.toLowerCase().includes("complaint");

    let title = `📧 SES Reputation Alert [${process.env.RAW_APPLICATION_NAME}]`;
    let emoji = "⚠️";
    let color = 16776960; // Yellow

    if (isBounceAlarm) {
      title = "📧 SES High Bounce Rate Alert";
      emoji = "📈";
      color = 16711680; // Red
    } else if (isComplaintAlarm) {
      title = "📧 SES High Complaint Rate Alert";
      emoji = "🚨";
      color = 16711680; // Red
    }

    const embed: DiscordEmbed = {
      title,
      url: `https://${region}.console.aws.amazon.com/cloudwatch/home?region=${region}#alarmsV2:alarm/${encodeURIComponent(
        body.AlarmName,
      )}`,
      color,
      description: `**${
        body.AlarmName
      }**\n\n${emoji} SES reputation metrics have exceeded threshold\n\n**Metric:** ${metricName}\n**Threshold:** ${
        threshold * 100
      }%\n**State:** ${body.NewStateValue}\n**Reason:** ${body.NewStateReason}`,
      timestamp: body.StateChangeTime,
      fields: [
        {
          name: "Account",
          value: body.AWSAccountId || "Unknown",
          inline: true,
        },
        {
          name: "Region",
          value: region,
          inline: true,
        },
        {
          name: "Threshold",
          value: `${threshold * 100}%`,
          inline: true,
        },
        {
          name: "Action Required",
          value: isBounceAlarm
            ? "Review bounce reasons and clean email lists"
            : isComplaintAlarm
              ? "Review complaint reasons and unsubscribe mechanisms"
              : "Investigate SES reputation issues",
          inline: false,
        },
      ],
    };

    await publishNotification([embed]);
    logger.info("SES alarm notification sent", {
      alarmName: body.AlarmName,
      metricName,
      threshold,
    });
  }
}

export const handler = HandleSESAlarmLambda.toHandler();
