import { useMemo } from "react";

const EMOJI_CREATE_ROLES = new Set(["SELLER", "ILLUSTRACTOR", "ILLUSTRATOR"]);
const ADMIN_REVIEW_ROLES = new Set(["ADMIN"]);
const ILLUSTRATOR_REVIEW_ROLES = new Set(["ILLUSTRACTOR", "ILLUSTRATOR"]);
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
  const canReviewAdminMemeEmoji = userRoles.some((role) => ADMIN_REVIEW_ROLES.has(role));
  const canReviewIllustratorDraft = userRoles.some((role) => ILLUSTRATOR_REVIEW_ROLES.has(role));
  const canReviewOwnerFinal = userRoles.includes("USER") || userRoles.includes("SELLER");

  return {
    canCreateEmoji,
    canReviewAdminMemeEmoji,
    canReviewIllustratorDraft,
    canReviewOwnerFinal,
    userRoles,
  };
}
