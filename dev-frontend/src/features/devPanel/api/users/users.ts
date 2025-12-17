// src/features/devPanel/api/users/api.ts
import {DEV_API_GATEWAY, ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";
import {PATHS} from "@/features/devPanel/api/users/types/constants";
import type {PatchMyInfoReq, PatchMyRoleReq} from "@/features/devPanel/api/users/types/req";
import type {Me} from "@/features/devPanel/api/users/types/resp";

// GET /v1/users/me
export async function apiMyInfo() {
  const url = DEV_API_GATEWAY ? `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}` : PATHS.myInfo;
  return callJSON<Me>(url, {
    method: METHOD.get,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}

// PATCH /v1/users/me
export async function apiPatchMyInfo(payload: PatchMyInfoReq) {
  const url = DEV_API_GATEWAY ? `${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}` : PATHS.myInfo;
  return callJSON(url, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: payload,
  });
}

// PATCH /v1/users/me/role  (파일 메타가 이미 준비된 경우)
export async function apiPatchMyRole(payload: PatchMyRoleReq) {
  const url = DEV_API_GATEWAY ? `${DEV_API_GATEWAY}/${ENDPOINTS.myRole}` : PATHS.myRole;
  return callJSON(url, {
    method: METHOD.patch,
    credentials: "omit",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: payload,
  });
}
