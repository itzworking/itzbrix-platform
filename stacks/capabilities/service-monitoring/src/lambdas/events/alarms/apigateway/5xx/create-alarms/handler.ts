import { EventLambda } from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { getExistingApiNames } from "../../../../../../services/alarms/apigateway/get-existing-api-names";
import { createAlarms } from "../../../../../../services/alarms/apigateway/managed-alarms/create-alarms";
import { deleteOrphanedAlarms } from "../../../../../../services/alarms/apigateway/managed-alarms/delete-orphaned-alarms";
import { getAllManagedAlarms } from "../../../../../../services/alarms/apigateway/managed-alarms/get-all-managed-alarms";

type InputBody = EmptyBody;

class CreateAPIGateway5xxErrorAlarmsLambda extends EventLambda<InputBody> {
  async handle() {
    const existingApiNames = await getExistingApiNames();
    const existingAlarms = await getAllManagedAlarms();

    await deleteOrphanedAlarms({ existingApiNames, existingAlarms });
    await createAlarms({ existingApiNames, existingAlarms });
  }
}

export const handler = CreateAPIGateway5xxErrorAlarmsLambda.toHandler();
