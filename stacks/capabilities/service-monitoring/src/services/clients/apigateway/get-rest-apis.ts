import { GetRestApisCommand } from "@aws-sdk/client-api-gateway";
import { logger } from "@itzworking/powertools";

import { apigateway } from "./apigateway";

export const getRestApis = async () => {
  logger.debug({
    message: "send apigateway GetRestApisCommand",
    awsService: "apigateway",
    action: "GetRestApisCommand",
  });
  try {
    return apigateway.send(new GetRestApisCommand({}));
  } catch (error) {
    logger.error({
      message: "send apigateway GetRestApisCommand",
      awsService: "apigateway",
      action: "GetRestApisCommand",
      error,
    });
    throw error;
  }
};
