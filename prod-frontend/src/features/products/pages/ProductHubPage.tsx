import { useMemo } from "react";
import DomainHubPage from "../../../components/DomainHubPage";
import productHubIcon from "../../../asset/icon/hub/product.svg";
import { domainGuides } from "../../../constants/domainGuides";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";
import { hasProductManagementRole, hasProductReviewRole, hasProductPolicyViolationRole } from "../utils/productAccess";

const productLinks = [
  { badge: "ALL", title: "통합 상품", description: "모든 유형의 상품을 한 번에 둘러봅니다.", path: "/products/all" },
  { badge: "GOODS", title: "일반 상품", description: "굿즈와 생활용품을 확인합니다.", path: "/products/goods" },
  { badge: "EMOJI", title: "이모지 상품", description: "이모지 상품을 확인합니다.", path: "/products/emojis" },
  { badge: "MEME", title: "밈모지 상품", description: "밈모지 상품을 확인합니다.", path: "/products/memeemojis" },
  { badge: "CATEGORY", title: "카테고리별 상품", description: "카테고리를 기준으로 상품을 확인합니다.", path: "/products/categories" },
  { badge: "TAG", title: "태그별 상품", description: "태그를 기준으로 상품을 탐색합니다.", path: "/products/tags" },
  { badge: "MY", title: "나의 상품", description: "등록한 상품과 판매 상태를 관리합니다.", path: "/products/my" },
  { badge: "DRAFT", title: "나의 상품 초안 등록", description: "판매할 상품(이모지/밈모지 포함) 정보를 초안으로 작성하고 미리 확인합니다.", path: "/products/drafts/new" },
  { badge: "ADMIN", title: "상품 검수", description: "검수 대기 중인 상품을 확인하고 처리합니다.", path: "/products/reviews" },
  { badge: "ADMIN", title: "상품 정책 위반 결정", description: "정책 위반 상품을 확인하고 검색 및 추천에서 제외합니다.", path: "/products/policy-violations" },
];

export default function ProductHubPage() {
  const { authStatus, claims, user } = useAuth();
  const canManageProducts =
    authStatus === "authenticated" &&
    [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role].some(hasProductManagementRole);
  const canReviewProducts =
    authStatus === "authenticated" &&
    [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role].some(hasProductReviewRole);
  const canModerateProducts = authStatus === "authenticated" &&
    [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role].some(hasProductPolicyViolationRole);
  const items = useMemo(
    () =>
      productLinks.filter((item) => {
        if (item.path === "/products/policy-violations") return canModerateProducts;
        if (item.path === "/products/reviews") return canReviewProducts;
        return canManageProducts || !["/products/my", "/products/drafts/new"].includes(item.path);
      }),
    [canManageProducts, canReviewProducts, canModerateProducts],
  );

  return <DomainHubPage title="상품 둘러보기" description="확인하고 싶은 상품 메뉴를 선택해 주세요." icon={productHubIcon} guide={{ title: domainGuides.product.title, description: domainGuides.product.description, path: "/products/guide" }} items={items} />;
}
