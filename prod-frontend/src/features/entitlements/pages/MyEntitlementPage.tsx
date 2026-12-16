import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  getMyEntitlements,
  type EntitlementSummary,
  type EntitlementType,
} from "../api/getMyEntitlements";

type MyEntitlementPageProps = { type: EntitlementType };

const pageCopy = {
  "emoji": { title: "나의 이모지 현황", description: "등록한 이모지와 처리 상태를 확인합니다." },
  "meme-emoji": { title: "나의 밈모지 현황", description: "등록한 밈모지와 처리 상태를 확인합니다." },
} as const;

export default function MyEntitlementPage({ type }: MyEntitlementPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { authStatus, authorize } = useAuth();
  const [items, setItems] = useState<EntitlementSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const copy = pageCopy[type];

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getMyEntitlements(accessToken, type))
      .then(setItems)
      .catch(() => setMessage("권한 목록을 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, type]);

  if (authStatus === "checking") return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  if (authStatus === "guest") return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <SiteLayout>
      <section className="products-page product-review-page entitlement-page" aria-labelledby="my-entitlement-title">
        <header className="entitlement-page-header">
          <h1 id="my-entitlement-title">{copy.title}</h1>
          <p>{copy.description}</p>
          <div className="entitlement-type-selector">
            <button
              className="entitlement-type-toggle"
              type="button"
              aria-label="권한 현황 종류 변경"
              aria-expanded={isTypeMenuOpen}
              onClick={() => setIsTypeMenuOpen((open) => !open)}
            >
              <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
            </button>
            {isTypeMenuOpen ? (
              <div className="entitlement-type-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => navigate("/entitlements/emojis")}>이모지 현황</button>
                <button type="button" role="menuitem" onClick={() => navigate("/entitlements/meme-emojis")}>밈모지 현황</button>
              </div>
            ) : null}
          </div>
        </header>
        {isLoading ? <p role="status">목록을 불러오는 중입니다.</p> : null}
        {message ? <p className="promotion-form-message" role="alert">{message}</p> : null}
        {!isLoading && !message ? (
          <div className="product-review-table-wrap">
            <table className="product-review-table entitlement-table">
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">이름</th>
                  <th scope="col">설명</th>
                  <th scope="col">상태</th>
                  <th scope="col">등록일</th>
                </tr>
              </thead>
              <tbody>
                {items.length ? items.map((item, index) => (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    onClick={() => navigate(type === "emoji" ? `/emojis/${item.id}` : `/meme-emojis/${item.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigate(type === "emoji" ? `/emojis/${item.id}` : `/meme-emojis/${item.id}`);
                      }
                    }}
                  >
                    <td>{index + 1}</td>
                    <td>{item.name}</td>
                    <td>{item.description || "-"}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>{formatDate(item.createdAt)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={5}>등록된 항목이 없습니다.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("ko-KR");
}
