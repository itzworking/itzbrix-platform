import { logger } from "@itzworking/powertools";

import { ALARM_PREFIX } from "../../../../models/alarm-constants";
import { deleteAlarms } from "../../../clients/cloudwatch/delete-alarms";

export const deleteOrphanedAlarms = async (params: {
  existingApiNames: string[];
  existingAlarms: string[];
}) => {
  const alarmsToDelete: string[] = [];

  for (const alarmName of Object.keys(params.existingAlarms)) {
    const apiName = alarmName.replace(ALARM_PREFIX, "");
    if (!params.existingApiNames.includes(apiName)) {
      alarmsToDelete.push(alarmName);
    }
  }

  if (alarmsToDelete.length > 0) {
    logger.info({
      message: "Deleting orphaned alarms",
      alarmCount: alarmsToDelete.length,
      alarms: alarmsToDelete,
    });

    await deleteAlarms({
      AlarmNames: alarmsToDelete,
    });
  }
};
