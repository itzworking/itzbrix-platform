import { APIGatewayLambda } from "@itzworking/base-lambda";
import { EmptyBody } from "@itzworking/powertools";

class ThrowErrorLambda extends APIGatewayLambda<EmptyBody, EmptyBody> {
  async handle() {
    throw new Error("An error occurred. But it's okay.");
  }
}

export const handler = ThrowErrorLambda.toHandler();

export const authorizerId = null;
