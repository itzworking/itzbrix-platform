import { EventLambda } from "@itzworking/base-lambda";
import { logger } from "@itzworking/powertools";

import { CloudWatchAlarmMessage } from "../../../../../../models/cloudwatch-alarm-message";

type InputBody = CloudWatchAlarmMessage;

class HandleAPIGatewayInAlarmAlarmsLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    logger.info("Alarm received", { alarm: body });
  }
}

export const handler = HandleAPIGatewayInAlarmAlarmsLambda.toHandler();
