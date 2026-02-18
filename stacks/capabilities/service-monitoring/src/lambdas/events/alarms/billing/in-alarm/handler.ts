import { EventLambda } from "@itzworking/base-lambda";
import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../../../models/cloudwatch-alarm-message";
import {
  publishNotification,
  DiscordEmbed,
} from "../../../../../services/notification/publish-notification";

type InputBody = CloudWatchAlarmMessage;

class HandleBillingAlarmLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    logger.info("Billing alarm received", { alarm: body });

    const region = body.Region || "us-east-1";
    const threshold = body.Trigger?.Threshold || 0;

    const embed: DiscordEmbed = {
      title: `💰 AWS Billing Alert [${process.env.RAW_APPLICATION_NAME}]`,
      url: `https://${region}.console.aws.amazon.com/cloudwatch/home?region=${region}#alarmsV2:alarm/${encodeURIComponent(
        body.AlarmName,
      )}`,
      color: 16711680, // Red color
      description: `**${body.AlarmName}**\n\nEstimated charges have exceeded **$${threshold}**\n\n**State:** ${body.NewStateValue}\n**Reason:** ${body.NewStateReason}`,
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
          value: `$${threshold}`,
          inline: true,
        },
      ],
    };

    await publishNotification([embed]);
    logger.info("Billing alarm notification sent", {
      alarmName: body.AlarmName,
    });
  }
}

export const handler = HandleBillingAlarmLambda.toHandler();
