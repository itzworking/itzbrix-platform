import * as crypto from "crypto";

import { CONFIG } from "./config";

const { consumerKey, consumerSecret, token, tokenSecret } = CONFIG.oauth;

const NONCE_CHARS =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function percentEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, "%21")
    .replace(/\*/g, "%2A")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29");
}

function generateNonce(): string {
  let nonce = "";
  for (let i = 0; i < 32; i++) {
    nonce += NONCE_CHARS[Math.floor(Math.random() * NONCE_CHARS.length)];
  }
  return nonce;
}

function getParameterString(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([k, v]) => [percentEncode(k), percentEncode(v)])
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
}

export function buildOAuthHeader(
  method: string,
  url: string,
  queryParams: Record<string, string> = {},
): string {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = generateNonce();

  const oauthParams: Record<string, string> = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: nonce,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: timestamp,
    oauth_token: token,
    oauth_version: "1.0",
  };

  const allParams = { ...queryParams, ...oauthParams };
  const parameterString = getParameterString(allParams);
  const baseString = `${method.toUpperCase()}&${percentEncode(url)}&${percentEncode(parameterString)}`;
  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(tokenSecret)}`;

  const signature = crypto
    .createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");

  return [
    `OAuth oauth_consumer_key="${consumerKey}"`,
    `oauth_nonce="${nonce}"`,
    `oauth_signature="${percentEncode(signature)}"`,
    `oauth_signature_method="HMAC-SHA1"`,
    `oauth_timestamp="${timestamp}"`,
    `oauth_token="${token}"`,
    `oauth_version="1.0"`,
  ].join(", ");
}
