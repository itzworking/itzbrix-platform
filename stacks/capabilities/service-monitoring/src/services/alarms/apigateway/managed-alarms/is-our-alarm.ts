import { CREATED_BY_ALARM_TAG } from "../../../../models/alarm-constants";
import { listTagsForResource } from "../../../clients/cloudwatch/list-tags-for-resource";

const awsRegion = process.env.AWS_REGION || "";
const awsAccountId = process.env.AWS_ACCOUNT_ID || "";

export const isOurAlarm = async (alarmName: string): Promise<boolean> => {
  const alarmArn = `arn:aws:cloudwatch:${awsRegion}:${awsAccountId}:alarm:${alarmName}`;
  const response = await listTagsForResource(alarmArn);
  return (
    response.Tags?.some(
      (tag) => tag.Key === "CreatedBy" && tag.Value === CREATED_BY_ALARM_TAG,
    ) || false
  );
};
