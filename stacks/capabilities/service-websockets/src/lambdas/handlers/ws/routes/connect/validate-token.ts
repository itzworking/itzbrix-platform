import { logger, UnauthorizedError } from "@itzworking/powertools";

import { base64urlDecode } from "./base64-utils";
import { CognitoJWTPayload, JWTHeader } from "./types";
import { verifySignature } from "./verify-signature";

const cognitoUserPoolId = process.env.MAIN_USER_POOL_ID || "";
const region = process.env.AWS_REGION;

export const validateToken = async (
  token: string,
): Promise<CognitoJWTPayload> => {
  const [headerB64, payloadB64, signatureB64] = token.split(".");

  if (!headerB64 || !payloadB64 || !signatureB64) {
    throw new UnauthorizedError("Invalid token format");
  }

  const header = JSON.parse(base64urlDecode(headerB64).toString()) as JWTHeader;
  const payload = JSON.parse(
    base64urlDecode(payloadB64).toString(),
  ) as CognitoJWTPayload;

  // Verify algorithm
  if (header.alg !== "RS256") {
    throw new UnauthorizedError("Invalid algorithm. Expected RS256");
  }

  // Verify signature
  const isSignatureValid = await verifySignature(token, header);
  if (!isSignatureValid) {
    throw new UnauthorizedError("Invalid token signature");
  }

  // Basic payload validation
  const now = Math.floor(Date.now() / 1000);

  if (payload.exp < now) {
    throw new UnauthorizedError("Token expired");
  }

  // if (payload.aud !== COGNITO_CLIENT_ID) {
  //   throw new UnauthorizedError("Invalid audience");
  // }

  if (
    payload.iss !==
    `https://cognito-idp.${region}.amazonaws.com/${cognitoUserPoolId}`
  ) {
    throw new UnauthorizedError("Invalid issuer");
  }

  if (payload.token_use !== "access" && payload.token_use !== "id") {
    throw new UnauthorizedError("Invalid token use");
  }

  // Optional: Check if token was issued in the future (clock skew protection)
  if (payload.iat > now + 300) {
    // 5 minutes clock skew allowance
    throw new UnauthorizedError("Token used before issued");
  }

  logger.info(
    `Token validation and signature verification passed for user: ${payload.sub}`,
  );
  return payload;
};
