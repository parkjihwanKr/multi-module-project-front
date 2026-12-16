import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type UserHealthCheckResponse = {
  status: string;
  service: "user";
  env: string;
  ts: string;
};

export async function healthCheckUser(): Promise<UserHealthCheckResponse> {
  const response = await fetch(new URL("/v1/users/health", API_GATEWAY), {
    method: "GET",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: { Accept: "application/json" },
  });

  return readStandardResponse<UserHealthCheckResponse>(response, "User health check");
}
