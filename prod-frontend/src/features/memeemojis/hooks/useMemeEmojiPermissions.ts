import { useMemo } from "react";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";

const EMOJI_CREATE_ROLES = new Set(["SELLER", "ILLUSTRACTOR", "ILLUSTRATOR"]);
const ADMIN_REVIEW_ROLES = new Set([
  "ADMIN",
  "ROLE_ADMIN",
]);
const ILLUSTRATOR_REVIEW_ROLES = new Set([
  "ILLUSTRACTOR",
  "ILLUSTRATOR",
  "ROLE_ILLUSTRACTOR",
  "ROLE_ILLUSTRATOR",
]);
const FINAL_SUBMISSION_ROLES = new Set([
  "ILLUSTRATOR",
  "ROLE_ILLUSTRATOR",
]);
function normalizeRoles(...values: unknown[]) {
  return values
    .flatMap((value) => Array.isArray(value) ? value : [value])
    .flatMap((value) => String(value ?? "").split(","))
    .map((role) => role.trim().toUpperCase())
    .filter(Boolean);
}

export function useMemeEmojiPermissions() {
  const { user, claims } = useAuth();
  const userRoles = useMemo(
    () => normalizeRoles(user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role),
    [claims, user?.role],
  );
  const canCreateEmoji = userRoles.some((role) => EMOJI_CREATE_ROLES.has(role));
  const canReviewAdminMemeEmoji = userRoles.some((role) => ADMIN_REVIEW_ROLES.has(role));
  const canReviewIllustratorDraft = userRoles.some((role) => ILLUSTRATOR_REVIEW_ROLES.has(role));
  const canSubmitMemeEmojiFinal = userRoles.some((role) => FINAL_SUBMISSION_ROLES.has(role));
  const canReviewOwnerFinal = userRoles.includes("USER")
    || userRoles.includes("ROLE_USER")
    || userRoles.includes("SELLER");

  return {
    canCreateEmoji,
    canReviewAdminMemeEmoji,
    canReviewIllustratorDraft,
    canSubmitMemeEmojiFinal,
    canReviewOwnerFinal,
    userRoles,
  };
}
