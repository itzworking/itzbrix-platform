import { ALARM_PREFIX } from "../../../../models/alarm-constants";
import { describeAlarms } from "../../../clients/cloudwatch/describe-alarms";

import { isOurAlarm } from "./is-our-alarm";

export const getAllManagedAlarms = async () => {
  const managedAlarms: string[] = [];
  let nextToken: string | undefined;

  do {
    const response = await describeAlarms({
      AlarmNamePrefix: ALARM_PREFIX,
      NextToken: nextToken,
    });

    for (const alarm of response.MetricAlarms || []) {
      if (!alarm.AlarmName) continue;

      const isOurAlarmResponse = await isOurAlarm(alarm.AlarmName);
      if (isOurAlarmResponse) {
        managedAlarms.push(alarm.AlarmName);
      }
    }

    nextToken = response.NextToken;
  } while (nextToken);

  return managedAlarms;
};
