const PRODUCT_MANAGEMENT_ROLES = new Set(["SELLER", "ADMIN", "ILLUSTRATOR", "ILLUSTRACTOR"]);
const PRODUCT_REVIEW_ROLES = new Set(["ADMIN", "ILLUSTRATOR", "ILLUSTRACTOR"]);

function normalizeRole(role: unknown) {
  return String(role ?? "").trim().toUpperCase().replace(/^ROLE_/, "");
}

export function hasProductManagementRole(role: unknown) {
  return PRODUCT_MANAGEMENT_ROLES.has(normalizeRole(role));
}

export function hasProductReviewRole(role: unknown) {
  return PRODUCT_REVIEW_ROLES.has(normalizeRole(role));
}

export function hasProductPolicyViolationRole(role: unknown) {
  return normalizeRole(role) === "ADMIN";
}
