import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { hasProductManagementRole } from "../../products/utils/productAccess";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMyPage } from "../api/getMyPage";
import { softDeleteMyUser } from "../api/softDeleteMyUser";
import MyPageProfileHeader from "../components/MyPageProfileHeader";
import MyPageRecentOrders from "../components/MyPageRecentOrders";
import MyPageSecurityPanel from "../components/MyPageSecurityPanel";
import MyPageSellerActivity from "../components/MyPageSellerActivity";
import MyPageSellerBanner from "../components/MyPageSellerBanner";
import MyPageSummary from "../components/MyPageSummary";
import WithdrawUserModal from "../components/WithdrawUserModal";
import { mockMyInfo } from "../constants/mockMyInfo";
import type { MyPageResponse } from "../types";

export default function MyPage() {
  const navigate = useNavigate();
  const { authorize, user } = useAuth();
  const [myPage, setMyPage] = useState<MyPageResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMockData, setIsUsingMockData] = useState(true);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawMessage, setWithdrawMessage] = useState("");

  useEffect(() => {
    void authorize(getMyPage)
      .then((response) => {
        setMyPage(response);
        setIsUsingMockData(false);
      })
      .catch(() => setIsUsingMockData(true))
      .finally(() => setIsLoading(false));
  }, [authorize, navigate]);

  const myInfo = myPage ?? mockMyInfo;
  const summaryValues = myPage?.orderSummaryHistorySnapshot
    ? ([
        myPage.orderSummaryHistorySnapshot.totalCount,
        myPage.myCartTotalCount,
        myPage.myProductTotalCount,
        myPage.myPromotionTotalCount,
        myPage.myEmojiTotalCount + myPage.myMemeEmojiTotalCount,
      ] as const)
    : undefined;

  const handleWithdraw = async () => {
    setIsWithdrawing(true);
    setWithdrawMessage("");

    try {
      await authorize(softDeleteMyUser);
      navigate("/login");
    } catch {
      setWithdrawMessage("회원 탈퇴 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <SiteLayout>
      <section className="my-page" aria-labelledby="my-page-title">
        {isLoading || isUsingMockData ? (
          <div className="my-page-preview-notice">
            <p>{isLoading ? "실제 회원 정보를 확인하는 동안 임시 데이터를 표시합니다." : "로그인 전 UI 확인을 위한 임시 데이터입니다."}</p>
            <Link to="/login">로그인 페이지로 이동</Link>
          </div>
        ) : null}

        <MyPageProfileHeader myInfo={myInfo} onWithdrawClick={() => setIsWithdrawModalOpen(true)} />
        <MyPageSummary values={summaryValues} />

        <div className="my-page-dashboard">
          <div className="my-page-main-column">
            <MyPageRecentOrders
              histories={myPage?.orderSummaryHistorySnapshot?.histories}
              showAllOrders={showAllOrders}
              onToggleShowAll={() => setShowAllOrders((current) => !current)}
            />
            <MyPageSellerBanner />
          </div>

          <aside className="my-page-side-column">
            <MyPageSellerActivity productCount={myPage?.myProductTotalCount} />
            {hasProductManagementRole(user?.role) && <Link to="/orders/seller/settlements">판매 정산</Link>}
            <MyPageSecurityPanel />
          </aside>
        </div>
      </section>

      {isWithdrawModalOpen ? (
        <WithdrawUserModal
          isSubmitting={isWithdrawing}
          message={withdrawMessage}
          onClose={() => setIsWithdrawModalOpen(false)}
          onConfirm={() => void handleWithdraw()}
        />
      ) : null}
    </SiteLayout>
  );
}
