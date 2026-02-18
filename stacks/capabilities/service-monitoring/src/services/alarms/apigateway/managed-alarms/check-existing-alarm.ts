import { describeAlarms } from "../../../clients/cloudwatch/describe-alarms";

import { isOurAlarm } from "./is-our-alarm";

export const checkExistingAlarm = async (alarmName: string) => {
  const response = await describeAlarms({
    AlarmNames: [alarmName],
  });

  if (!response.MetricAlarms?.length) {
    return false;
  }

  return isOurAlarm(alarmName);
};
