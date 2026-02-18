import {
  APIGatewayLambda,
  RequiresCognitoGroups,
} from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

import { sendWebSocketMessageToUser } from "@/service-websockets/services/send-websocket-message-to-user";
import { WebSocketMessageType } from "@/service-websockets/services/types";
import { CognitoGroup } from "@/shared/common/dto/cognito-group";
import { getContextUserId } from "@/shared/utils/get-context-user-id";

@RequiresCognitoGroups(CognitoGroup.MASTER)
class TestSelfWebSocketLambda extends APIGatewayLambda<EmptyBody, EmptyBody> {
  async handle() {
    const performedBy = getContextUserId();
    await sendWebSocketMessageToUser(performedBy, {
      type: WebSocketMessageType.TEST,
      data: {
        performedBy,
        target: "SELF",
      },
    });
  }
}

export const handler = TestSelfWebSocketLambda.toHandler();
