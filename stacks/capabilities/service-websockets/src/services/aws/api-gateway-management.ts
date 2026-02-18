import { ApiGatewayManagementApiClient } from "@aws-sdk/client-apigatewaymanagementapi";

export const apiGatewayManagement = new ApiGatewayManagementApiClient({
  endpoint: `https://ws.${process.env.DOMAIN_NAME}`,
});
