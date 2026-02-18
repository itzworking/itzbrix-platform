import {
  DeleteAlarmsCommand,
  DeleteAlarmsCommandInput,
} from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const deleteAlarms = async (params: DeleteAlarmsCommandInput) => {
  logger.debug({
    message: "send cloudwatch DeleteAlarmsCommand",
    awsService: "cloudwatch",
    action: "DeleteAlarmsCommand",
    params,
  });
  try {
    return cloudwatch.send(new DeleteAlarmsCommand(params));
  } catch (error) {
    logger.error({
      message: "send cloudwatch DeleteAlarmsCommand",
      awsService: "cloudwatch",
      action: "DeleteAlarmsCommand",
      params,
      error,
    });
    throw error;
  }
};
