import { API_GATEWAY } from "../../auth/api/authConfig";
import { REQUEST_CREDENTIALS } from "../../auth/constants/authConstants";
import { readStandardResponse } from "../../auth/api/standardResponse";

export type BroadcastChannel = "IN_APP" | "PUSH" | "EMAIL";
export type BroadcastSeverity = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";

export type SendBroadcastNotificationRequest = {
  title: string;
  message: string;
  channel: BroadcastChannel;
  severity: BroadcastSeverity;
  broadcastId: string;
};

export type SendBroadcastNotificationResponse = {
  notificationId: string;
  broadcastId: string;
  status: string;
  createdAt: string;
};

export async function sendBroadcastNotification(
  accessToken: string,
  request: SendBroadcastNotificationRequest,
): Promise<SendBroadcastNotificationResponse> {
  const response = await fetch(new URL("/v1/notifications/broadcasts", API_GATEWAY), {
    method: "POST",
    credentials: REQUEST_CREDENTIALS.INCLUDE,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...request,
      audienceType: "ALL_USERS",
      targetKey: "ALL_USERS",
    }),
  });

  return readStandardResponse<SendBroadcastNotificationResponse>(response, "Send broadcast notification", {
    showSuccess: false,
  });
}
