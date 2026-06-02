import { useMemo } from "react";

const EMOJI_CREATE_ROLES = new Set(["SELLER", "ILLUSTRACTOR", "ILLUSTRATOR"]);
const DEFAULT_MOCK_ROLE = "USER";

function getMockUserRoles() {
  const storedRole = window.localStorage.getItem("mockUserRole") || DEFAULT_MOCK_ROLE;
  return storedRole
    .split(",")
    .map((role) => role.trim().toUpperCase())
    .filter(Boolean);
}

export function useMemeEmojiPermissions() {
  const userRoles = useMemo(getMockUserRoles, []);
  const canCreateEmoji = userRoles.some((role) => EMOJI_CREATE_ROLES.has(role));

  return {
    canCreateEmoji,
    userRoles,
  };
}
