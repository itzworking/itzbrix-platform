import { ListTagsForResourceCommand } from "@aws-sdk/client-cloudwatch";
import { logger } from "@itzworking/powertools";

import { cloudwatch } from "./cloudwatch";

export const listTagsForResource = async (arn: string) => {
  logger.debug({
    message: "send cloudwatch ListTagsForResourceCommand",
    awsService: "cloudwatch",
    action: "ListTagsForResourceCommand",
    arn,
  });
  try {
    return cloudwatch.send(
      new ListTagsForResourceCommand({ ResourceARN: arn }),
    );
  } catch (error) {
    logger.error({
      message: "send cloudwatch ListTagsForResourceCommand",
      awsService: "cloudwatch",
      action: "ListTagsForResourceCommand",
      arn,
      error,
    });
    throw error;
  }
};
