import { EventLambda } from "@itzworking/base-lambda";
import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../../../models/cloudwatch-alarm-message";
import { LambdaInAlarm } from "../../../../../models/lambda-in-alarm";
import { getLambdasInAlarmFromMetrics } from "../../../../../services/alarms/lambda/get-lambdas-in-alarm-from-metrics";
import { isLambdaAlarmValid } from "../../../../../services/alarms/lambda/is-lambda-alarm-valid";
import { sendLambdaInAlarmsNotification } from "../../../../../services/alarms/lambda/send-lambda-in-alarms-notification";
import { setLogsToLambdasInAlarm } from "../../../../../services/alarms/lambda/set-logs-to-lambdas-in-alarm";
import { listAllCloudwatchMetricsByName } from "../../../../../services/clients/cloudwatch/list-all-cloudwatch-metrics-by-name";

type InputBody = CloudWatchAlarmMessage;

class HandleLambdaInAlarmAlarmsLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    logger.info("Alarm received", { alarm: body });
    if (!isLambdaAlarmValid(body)) {
      return;
    }

    const maxWaitMs = 8 * 60 * 1000; // 8 minutes
    const pollIntervalMs = 30 * 1000; // 30 seconds
    const start = Date.now();

    let tries = 0;
    let lambdasInAlarm: LambdaInAlarm[] = [];
    while (Date.now() - start < maxWaitMs) {
      await new Promise((r) => setTimeout(r, pollIntervalMs));
      tries++;
      const lambdaMetrics = await listAllCloudwatchMetricsByName(
        body.Trigger.MetricName,
      );
      lambdasInAlarm = await getLambdasInAlarmFromMetrics(body, lambdaMetrics);
      if (lambdasInAlarm.length > 0) {
        // Data is ready, proceed!
        break;
      }
    }

    await setLogsToLambdasInAlarm(lambdasInAlarm, body.Trigger.Period);
    await sendLambdaInAlarmsNotification(body, lambdasInAlarm, tries);
  }
}

export const handler = HandleLambdaInAlarmAlarmsLambda.toHandler();
