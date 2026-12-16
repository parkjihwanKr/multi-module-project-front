import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";
import type { MyInfo } from "../types";

let myInfoRequest: Promise<MyInfo> | null = null;

export async function getMyInfo(): Promise<MyInfo> {
  if (myInfoRequest) {
    return myInfoRequest;
  }

  myInfoRequest = loadMyInfo().finally(() => {
    myInfoRequest = null;
  });

  return myInfoRequest;
}

async function loadMyInfo(): Promise<MyInfo> {
  const response = await fetch(new URL("/v1/users/me", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
    },
  });

  // 최초 진입의 비로그인 응답은 guest 상태 판별용이므로 전역 오류 모달을 띄우지 않는다.
  return readStandardResponse<MyInfo>(response, "Get my info", {
    suppressErrorModal: true,
  });
}
