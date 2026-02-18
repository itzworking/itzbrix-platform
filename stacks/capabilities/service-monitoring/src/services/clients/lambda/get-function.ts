import {
  GetFunctionCommand,
  GetFunctionCommandInput,
} from "@aws-sdk/client-lambda";
import { logger } from "@itzworking/powertools";

import { lambda } from "./lambda";

export const getFunction = async (params: GetFunctionCommandInput) => {
  logger.debug({
    message: "send lambda GetFunctionCommand",
    awsService: "lambda",
    action: "GetFunctionCommand",
    params,
  });
  try {
    return lambda.send(new GetFunctionCommand(params));
  } catch (error) {
    logger.error({
      message: "send lambda GetFunctionCommand",
      awsService: "lambda",
      action: "GetFunctionCommand",
      params,
      error,
    });
    throw error;
  }
};
