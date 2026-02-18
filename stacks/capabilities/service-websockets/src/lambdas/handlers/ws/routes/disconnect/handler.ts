import { APIGatewayLambda } from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { removeStaleConnection } from "../../../../../services/remove-stale-connection";

class HandleWebSocketDisconnectionLambda extends APIGatewayLambda<
  EmptyBody,
  EmptyBody
> {
  async handle() {
    const { connectionId } = this.originalEvent.requestContext;
    await removeStaleConnection(connectionId);
  }
}

export const handler = HandleWebSocketDisconnectionLambda.toHandler();
