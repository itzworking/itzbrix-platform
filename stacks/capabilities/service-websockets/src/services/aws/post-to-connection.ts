import {
  PostToConnectionCommand,
  PostToConnectionCommandInput,
  PostToConnectionCommandOutput,
} from "@aws-sdk/client-apigatewaymanagementapi";
import { logger } from "@itzworking/powertools";

import { apiGatewayManagement } from "./api-gateway-management";

export const postToConnection = async (
  input: PostToConnectionCommandInput,
): Promise<PostToConnectionCommandOutput> => {
  logger.debug({
    message: "send apiGatewayManagement PostToConnectionCommand",
    awsService: "apiGatewayManagement",
    action: "PostToConnectionCommand",
    input,
  });
  try {
    return apiGatewayManagement.send(new PostToConnectionCommand(input));
  } catch (error) {
    logger.error({
      message: "send apiGatewayManagement PostToConnectionCommand",
      awsService: "apiGatewayManagement",
      action: "PostToConnectionCommand",
      input,
      error,
    });
    throw error;
  }
};
