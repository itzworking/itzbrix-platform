export interface CognitoJWTPayload {
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  token_use: string;
  "cognito:username"?: string;
  username?: string;
  email?: string;
  email_verified?: boolean;
  "cognito:groups"?: string[];
  preferred_username?: string;
}

export interface JWTHeader {
  alg: string;
  kid: string;
  typ: string;
}

export interface JWKSKey {
  kid: string;
  kty: string;
  use: string;
  n: string;
  e: string;
  alg?: string;
}

export interface JWKSResponse {
  keys: JWKSKey[];
}
