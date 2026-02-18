import { APIGatewayLambda } from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

class HandleWebSocketDefaultRouteLambda extends APIGatewayLambda<
  EmptyBody,
  EmptyBody
> {
  async handle() {
    // Implement as needed for your default route.
  }
}

export const handler = HandleWebSocketDefaultRouteLambda.toHandler();
