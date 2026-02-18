import * as crypto from "crypto";

import { logger, PreconditionRequiredError } from "@itzworking/powertools";

import { base64urlDecode, base64urlEscape } from "./base64-utils";
import { JWKSResponse, JWTHeader } from "./types";

const cognitoUserPoolId = process.env.MAIN_USER_POOL_ID || "";
const region = process.env.AWS_REGION;

let jwksKeys: JWKSResponse | null = null;

const getJWKS = async (): Promise<JWKSResponse> => {
  if (jwksKeys) return jwksKeys;

  try {
    const url = `https://cognito-idp.${region}.amazonaws.com/${cognitoUserPoolId}/.well-known/jwks.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch JWKS: ${response.status} ${response.statusText}`,
      );
    }

    jwksKeys = (await response.json()) as JWKSResponse;
    return jwksKeys;
  } catch (error) {
    throw new PreconditionRequiredError(
      `Error fetching JWKS: ${(error as Error).message}`,
    );
  }
};

const getSigningKey = async (kid: string): Promise<crypto.KeyObject> => {
  const jwks = await getJWKS();
  const key = jwks.keys.find((k) => k.kid === kid);

  if (!key) {
    throw new Error(`Unable to find a signing key that matches '${kid}'`);
  }

  if (key.kty !== "RSA") {
    throw new Error("Only RSA keys are supported");
  }

  // Convert JWK to PEM format
  const modulus = base64urlDecode(key.n);
  const exponent = base64urlDecode(key.e);

  // Create RSA public key from modulus and exponent
  const publicKey = crypto.createPublicKey({
    key: {
      kty: "RSA",
      n: base64urlEscape(modulus.toString("base64")),
      e: base64urlEscape(exponent.toString("base64")),
    },
    format: "jwk",
  });

  return publicKey;
};

export const verifySignature = async (
  token: string,
  header: JWTHeader,
): Promise<boolean> => {
  try {
    const [headerB64, payloadB64, signatureB64] = token.split(".");
    const signingInput = `${headerB64}.${payloadB64}`;
    const signature = base64urlDecode(signatureB64);

    // Get the signing key
    const publicKey = await getSigningKey(header.kid);

    // Verify signature
    const verify = crypto.createVerify("RSA-SHA256");
    verify.update(signingInput);
    verify.end();

    return verify.verify(publicKey, signature);
  } catch (error) {
    logger.error(`Signature verification failed: ${(error as Error).message}`, {
      error,
    });
    return false;
  }
};
