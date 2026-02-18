import {
  EventLambda,
  HandleEventParameters,
  UnmarshalledDynamoDBStreamRecord,
} from "@itzworking/base-lambda";
import { EventsManager } from "@itzworking/events-manager";
import { logger } from "@itzworking/powertools";
import { DynamoDBRecord } from "aws-lambda";

import { DynamodbEventDetail } from "../../../../models/dynamodb-event-detail";
import { detectChanges } from "../../../../services/detect-changes";

const eventTypeMap = {
  INSERT: "Created",
  MODIFY: "Updated",
  REMOVE: "Deleted",
};

type InputBody = UnmarshalledDynamoDBStreamRecord;

class HandleDynamoDBStreamLambda extends EventLambda<InputBody> {
  async handle(body: InputBody, parameters: HandleEventParameters) {
    if (!body.eventName) {
      return;
    }

    const record = parameters.record as DynamoDBRecord;

    const entityData =
      body.eventName === "REMOVE" ? body.oldImage : body.newImage;

    if (!entityData) {
      logger.warn("No entity data found in body", {
        recordId: record.eventID,
        eventName: body.eventName,
      });
      return;
    }

    const entityType = entityData.type;
    if (!entityType) {
      logger.warn("No entity type found in body", {
        recordId: record.eventID,
      });
      return;
    }

    if (!eventTypeMap[body.eventName]) {
      logger.warn("Unsupported event", {
        eventName: body.eventName,
      });
      return;
    }

    const eventType = `${entityType}${eventTypeMap[body.eventName]}`;

    const dynamodbTableName =
      record.eventSourceARN?.includes("table/") &&
      record.eventSourceARN?.includes("/stream")
        ? record.eventSourceARN.split("table/")[1].split("/stream")[0]
        : undefined;

    const changes = detectChanges(body.oldImage, body.newImage);
    const updatedPaths = changes
      ?.map((change) => change.path)
      ?.sort((a, b) => {
        const segmentsA = a.split(".");
        const segmentsB = b.split(".");

        const minLength = Math.min(segmentsA.length, segmentsB.length);

        for (let i = 0; i < minLength; i++) {
          if (segmentsA[i] !== segmentsB[i]) {
            return segmentsA[i].localeCompare(segmentsB[i]);
          }
        }
        return segmentsA.length - segmentsB.length;
      });

    const eventData = new DynamodbEventDetail({
      dynamodbEventName: body.eventName,
      dynamodbEventSourceARN: record.eventSourceARN,
      dynamodbTableName,
      oldImage: body.oldImage,
      newImage: body.newImage,
      changes,
      updatedPaths,
    });

    logger.debug("Publishing event", {
      eventType,
      entityType,
      recordId: record.eventID,
    });

    await EventsManager.publishEvent(DynamodbEventDetail, eventType, eventData);

    logger.info("Successfully published event", {
      eventType,
      entityId: eventData?.newImage?.id || eventData?.oldImage?.id,
      recordId: record.eventID,
    });
  }
}

export const handler = HandleDynamoDBStreamLambda.toHandler();
