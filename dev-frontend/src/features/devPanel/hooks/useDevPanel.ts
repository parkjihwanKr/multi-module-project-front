// src/features/devPanel/hooks/useDevPanel.ts
import {useCallback, useState} from "react";
import {getRedirectUrl} from "../api/env";
import {
  apiLogout,
  apiMyInfo,
  apiOrderCreate,
  apiPaymentsMe,
  apiProductDetail, apiRequestPatchMyRole,
} from "../api/client";

type StdResp<T = unknown> = {
  ok: boolean;
  status: number;
  statusText: string;
  data: T | null;
};

export function useDevPanel() {
  const loginRedirectUrl = getRedirectUrl();
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("Ready.");

  const show = useCallback((label: string, data: unknown) => {
    const body = typeof data === "string" ? data : JSON.stringify(data, null, 2);
    setOutput(`[${new Date().toLocaleString()}] ${label}\n\n${body}`);
  }, []);

  const wrap = useCallback(
      <T extends StdResp["data"]>(label: string, fn: () => Promise<StdResp<T>>) =>
          async () => {
            setLoading(true);
            try {
              const { ok, status, statusText, data }
                  = await fn();
              const tag = ok ? `${label} — ${status} ${statusText}` : `${label} — ${status} ${statusText}`;
              show(tag, data);
            } catch (e: any) {
              // 표준 API는 보통 throw하지 않지만, 네트워크 예외 대비
              show(`${label} — ERROR`, String(e?.message || e));
            } finally {
              setLoading(false);
            }
          },
      [show]
  );

  // 액션들
  const onLogin = wrap("Login", async () => {
    const to = loginRedirectUrl;
    window.location.replace(to);
    return { ok: true, status: 302, statusText: "Redirect", data: { to } };
  });

  const onLogout = wrap("Logout", async () => {
    return await apiLogout();
  });

  const onRequestPatchRole = async () => {
    // 화면에서 모달을 직접 열지 않는다면: 라우팅/상태-setter를 호출
    // ex) setOpenRoleModal(true) 를 여기서 관리한다면 lift-up 필요
    // 만약 모달은 DevPanelMain에서 열면, 여기선 단순 no-op 또는 로그
    console.log("request to open PatchRole modal");
    const input = {};
    return await apiRequestPatchMyRole(input);
  };


  const onMyInfo = wrap("내 정보 조회", apiMyInfo);
  // 상품
  // TODO: 해당 부분은 임시로 api 요청을 전달하는 거짓된 API이기에 추후 삭제 예정
  const onCreateProduct = wrap("상품 등록 (stub)", apiMyInfo);
  const onListProducts = wrap("상품 리스트 보기 (stub)", apiMyInfo);
  const onListMyProducts = wrap("나의 상품 리스트 보기 (stub)", apiMyInfo);
  const onProductDetail = wrap("상품 1개 상세보기", () => apiProductDetail(1));

  // 주문
  const onOrderOne = wrap("상품 1개 주문", () => apiOrderCreate({ productId: 1, quantity: 1 }));
  const onListMyOrders = wrap("나의 주문 내역 조회 (stub)", () => apiOrderCreate({ productId: 1, quantity: 1 }));

  // 결제
  const onListPayments = wrap("결제 내역 조회", apiPaymentsMe);

  // 100회 주문 (동시성 제한) — 표준 API 사용으로 통일
  const onOrderHundred = useCallback(async () => {
    if (!confirm("정말 상품 1개를 100번 주문하시겠습니까? (개발 환경 전용)")) return;
    setLoading(true);
    try {
      const N = 100;
      const concurrency = 5;
      let success = 0, fail = 0;

      const worker = async (count: number) => {
        for (let i = 0; i < count; i++) {
          const { ok } = await apiOrderCreate({ productId: 1, quantity: 1 });
          if (ok) success++; else fail++;
        }
      };

      const per = Math.floor(N / concurrency);
      const remainder = N % concurrency;
      await Promise.all(
          new Array(concurrency)
          .fill(0)
          .map((_, i) => worker(per + (i < remainder ? 1 : 0)))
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
    onRequestPatchRole,
    onCreateProduct,
    onListMyProducts,
    onListProducts,
    onProductDetail,
    onOrderOne,
    onOrderHundred,
    onListMyOrders,
    onListPayments,
  };
}
