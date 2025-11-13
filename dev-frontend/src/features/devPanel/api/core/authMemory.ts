// src/features/devPanel/api/core/authMemory.ts
let ACCESS_TOKEN_MEMORY: string | null = null;

export function setAccessToken(token: string | null) {
  ACCESS_TOKEN_MEMORY = token;
}

export function getAccessToken(): string | null {
  return ACCESS_TOKEN_MEMORY;
}

export function clearAuthMemory() {
  ACCESS_TOKEN_MEMORY = null;
}

export function authHeaders(): Record<string, string> {
  const t = getAccessToken();
  const h: Record<string, string> = {};
  if (t) h.Authorization = `Bearer ${t}`;
  return h;
}
