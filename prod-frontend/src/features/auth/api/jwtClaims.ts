import type { AccessTokenClaims } from "../types";

export const ACCESS_TOKEN_EMAIL_CLAIM = "https://memeowhub.com/claims:email";
export const ACCESS_TOKEN_ROLE_CLAIM = "https://memeowhub.com/claims:role";
export const ACCESS_TOKEN_USER_ID_CLAIM = "https://memeowhub.com/claims:user_id";

export function decodeAccessTokenClaims(accessToken: string): AccessTokenClaims {
  const payload = accessToken.split(".")[1];
  if (!payload) {
    return {};
  }

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as AccessTokenClaims;
  } catch {
    return {};
  }
}
