import {
  APIGatewayLambda,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { sendWebSocketMessageToGroup } from "@/service-websockets/services/send-websocket-message-to-group";
import { WebSocketMessageType } from "@/service-websockets/services/types";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";
import { getContextUserId } from "@/shared/utils/get-context-user-id";

@RequiresCognitoGroups(CognitoGroup.MASTER)
class TestAdminWebSocketLambda extends APIGatewayLambda<EmptyBody, EmptyBody> {
  async handle() {
    const performedBy = getContextUserId();
    await sendWebSocketMessageToGroup(CognitoGroup.MASTER, {
      type: WebSocketMessageType.TEST,
      data: {
        performedBy,
        target: "ADMIN",
      },
    });
  }
}

export const handler = TestAdminWebSocketLambda.toHandler();
