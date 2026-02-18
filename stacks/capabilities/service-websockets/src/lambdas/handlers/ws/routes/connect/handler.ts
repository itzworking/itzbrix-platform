import {
  APIGatewayLambda,
  HandleAPIRequestParameters,
} from "@itzworking/base-lambda";
import {
  BadRequestError,
  EmptyBody,
  logger,
  UnauthorizedError,
  UnexpectedError,
} from "@itzworking/powertools";

import { GroupWebSocketConnection } from "../../../../../models/group-websocket-connection";
import { UserWebSocketConnection } from "../../../../../models/user-websocket-connection";
import { GroupWebSocketConnectionRepository } from "../../../../../repositories/group-websocket-connection-repository";
import { UserWebSocketConnectionRepository } from "../../../../../repositories/user-websocket-connection-repository";

import { validateToken } from "./validate-token";

class HandleWebSocketConnectionLambda extends APIGatewayLambda<
  EmptyBody,
  EmptyBody
> {
  async handle(body: EmptyBody, parameters: HandleAPIRequestParameters) {
    const token =
      parameters.queryStringParameters.token ||
      parameters.queryStringParameters.access_token ||
      parameters.queryStringParameters.Authorization;

    if (!token) {
      throw new UnauthorizedError("No token provided");
    }

    const { connectionId, domainName, stage } =
      this.originalEvent.requestContext;
    if (!connectionId) {
      throw new BadRequestError("No connection ID found in request context");
    }

    const cleanToken = token.replace(/^Bearer /, "");
    const decoded = await validateToken(cleanToken);

    if (decoded.token_use !== "id") {
      throw new BadRequestError("Invalid token use, use idToken");
    }
    logger.debug("Received decoded token", { cognitoJWTPayload: decoded });

    const userId = decoded.preferred_username;
    if (!userId) {
      throw new UnexpectedError("No user ID found in token");
    }
    const groups = decoded["cognito:groups"] ?? [];

    const userWebSocketConnection = new UserWebSocketConnection({
      connectionId,
      userId,
      domainName,
      stage,
      groups,
    });
    await UserWebSocketConnectionRepository.insert(userWebSocketConnection);

    for (const group of groups) {
      const groupWebSocketConnection = new GroupWebSocketConnection({
        connectionId,
        userId,
        domainName,
        stage,
        group,
      });
      await GroupWebSocketConnectionRepository.insert(groupWebSocketConnection);
    }
  }
}

export const handler = HandleWebSocketConnectionLambda.toHandler();
