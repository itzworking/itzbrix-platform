import { EventLambda } from "@itzworking/base-lambda";
import { logger } from "@itzworking/powertools";

import { getAllManagedAlarms } from "../../../../../../services/alarms/apigateway/managed-alarms/get-all-managed-alarms";
import { deleteAlarms } from "../../../../../../services/clients/cloudwatch/delete-alarms";

interface CustomResourceEvent {
  RequestType: "Create" | "Update" | "Delete";
  RequestId: string;
  ResponseURL: string;
  ResourceType: string;
  LogicalResourceId: string;
  StackId: string;
  PhysicalResourceId?: string; // Only for Delete events
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ResourceProperties: Record<string, any>;
}

const generatePhysicalId = (event: CustomResourceEvent) => {
  return `${event.StackId.split("/")[1]}-${
    event.LogicalResourceId
  }-cleanup-alarms`;
};

const sendResponse = async (
  event: CustomResourceEvent,
  status: "SUCCESS" | "FAILED",
  reason?: string,
) => {
  const response = {
    Status: status,
    RequestId: event.RequestId,
    LogicalResourceId: event.LogicalResourceId,
    StackId: event.StackId,
    PhysicalResourceId: event.PhysicalResourceId || generatePhysicalId(event),
    Reason: reason,
  };
  const responseBody = JSON.stringify(response);

  try {
    const response = await fetch(event.ResponseURL, {
      method: "PUT",
      body: responseBody,
      headers: {
        "Content-Type": "",
        "Content-Length": responseBody.length.toString(),
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    logger.error({
      message: "Failed to send CloudFormation response",
      error,
      responseUrl: event.ResponseURL,
    });
    throw error;
  }
};

type InputBody = CustomResourceEvent;

class CleanupAPIGateway5xxErrorAlarmsLambda extends EventLambda<InputBody> {
  async handle(body: InputBody) {
    try {
      // Only process Delete events
      if (body.RequestType !== "Delete") {
        await sendResponse(body, "SUCCESS");
        return;
      }

      logger.info("Starting cleanup of API Gateway 5xx error alarms");

      const alarmsToDelete = await getAllManagedAlarms();

      if (alarmsToDelete.length > 0) {
        logger.info({
          message: "Deleting alarms",
          alarmCount: alarmsToDelete.length,
          alarms: alarmsToDelete,
        });

        await deleteAlarms({
          AlarmNames: alarmsToDelete,
        });
      } else {
        logger.info("No alarms found to delete");
      }

      await sendResponse(body, "SUCCESS");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      logger.error({
        message: "Failed to cleanup alarms",
        error,
        errorMessage,
      });
      await sendResponse(body, "FAILED", errorMessage);
      throw error;
    }
  }
}

export const handler = CleanupAPIGateway5xxErrorAlarmsLambda.toHandler();
