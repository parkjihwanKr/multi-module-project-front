// src/features/devPanel/hooks/useDevPanel.ts
import { useCallback, useState } from "react";
import {
  apiLogout,
  apiMyInfo,
  apiOrderCreate,
  apiPaymentsMe,
  apiProductDetail, clearAuthTokens,
} from "../api/client";

export function useDevPanel() {
  const loginRedirectUrl = "https://dev.auth.ap-northeast-2.amazoncognito.com/login?client_id=3cl5co374t00o6nuurgiu4qco0&redirect_uri=https%3A%2F%2Fpnql8ejfy3.execute-api.ap-northeast-2.amazonaws.com%2Fdev%2Fv1%2Fauth%2Fcallback&response_type=code&scope=email+openid+phone";
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("Ready.");

  const show = useCallback((label: string, data: unknown) => {
    const body = typeof data === "string" ? data : JSON.stringify(data, null, 2);
    setOutput(`[${new Date().toLocaleString()}] ${label}\n\n${body}`);
  }, []);

  const wrap = useCallback(
      <T extends { status: number; statusText: string; data: unknown }>(
          label: string,
          fn: () => Promise<T>
      ) =>
          async () => {
            setLoading(true);
            try {
              const { status, statusText, data } = await fn();
              show(`${label} — ${status} ${statusText}`, data);
            } catch (e: any) {
              show(`${label} — ERROR`, String(e?.message || e));
            } finally {
              setLoading(false);
            }
          },
      [show]
  );

  // 개별 액션들
  const onLogin = wrap("Login", async () => {
    const to = loginRedirectUrl;
    const stub = { status: 302, statusText: "Redirect", data: { to } };
    window.location.replace(to);
    // 반환 형태를 { status, statusText, data }로 맞췄기에 처리 로직 추가
    return stub;
  });

  const onLogout = wrap("Logout", async () => {
    let result;
    try{
      result = await apiLogout();
    }finally {
      clearAuthTokens();
    }
    if(result.ok) window.location.replace("/login");
    return result;
  });
  const onMyInfo = wrap("내 정보 조회", apiMyInfo);
  const onUpdateMyInfo = wrap("내 정보 조회", apiMyInfo);//apiUpdateMyInfo);

  // 상품
  const onCreateProduct = wrap("상품 등록", apiMyInfo);
  const onListProducts = wrap("상품 리스트 보기", apiMyInfo);
  const onListMyProducts = wrap("나의 상품 리스트 보기", apiMyInfo);
  const onProductDetail = wrap("상품 1개 상세보기", () => apiProductDetail(1));

  // 주문
  const onOrderOne = wrap("상품 1개 주문",
      () => apiOrderCreate({ productId: 1, quantity: 1 }));
  const onListMyOrders  = wrap("나의 주문 내역 조회",
      () => apiOrderCreate({ productId: 1, quantity: 1 }));

  // 결제
  const onListPayments = wrap("결제 내역 조회", apiPaymentsMe);

  // 100회 주문(동시성 제한)
  const onOrderHundred = useCallback(async () => {
    if (!confirm("정말 상품 1개를 100번 주문하시겠습니까? (개발 환경 전용)")) return;
    setLoading(true);
    try {
      const N = 100;
      const concurrency = 5;
      let success = 0,
          fail = 0;

      const worker = async (count: number) => {
        for (let i = 0; i < count; i++) {
          try {
            const { ok } = await fetch("v1/orders", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ productId: 1, quantity: 1 }),
            });
            if (ok) success++;
            else fail++;
          } catch {
            fail++;
          }
        }
      };

      const per = Math.floor(N / concurrency);
      const remainder = N % concurrency;
      await Promise.all(
          new Array(concurrency).fill(0).map((_, i) => worker(per + (i < remainder ? 1 : 0)))
      );

      show("상품 1개를 100번 주문 (요약)", { total: N, success, fail });
    } catch (e: any) {
      show("상품 1개를 100번 주문 — ERROR", String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }, [show]);

  return {
    loading,
    output,
    onLogin,
    onLogout,
    onMyInfo,
    onUpdateMyInfo,
    onCreateProduct,
    onListMyProducts,
    onListProducts,
    onProductDetail,
    onOrderOne,
    onOrderHundred,
    onListMyOrders,
    onListPayments
  };
}
