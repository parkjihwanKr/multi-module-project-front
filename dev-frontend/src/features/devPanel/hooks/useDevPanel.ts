// src/features/devPanel/hooks/useDevPanel.ts
import {useCallback, useState} from "react";
import {getRedirectUrl} from "../api/env";
import {apiLogout, apiMyInfo, apiPaymentsMe} from "../api/index";

type StdResp<T = unknown> = {
  ok: boolean;
  status: number;
  statusText: string;
  data: T | null;
};

export function useDevPanel() {
  const kakaoRedirectUrl = getRedirectUrl(); // 기존 로직 사용 (카카오)
  // const naverRedirectUrl = "";  // TODO: 준비되면 채우기
  // const googleRedirectUrl = ""; // TODO: 준비되면 채우기

  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("Ready.");

  const [loginOpen, setLoginOpen] = useState(false);

  const openLoginModal = useCallback(() => setLoginOpen(true), []);
  const closeLoginModal = useCallback(() => setLoginOpen(false), []);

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
  const onLogin = useCallback(() => {
    setLoginOpen(true);
    // 표준 출력 패널에도 기록
    show("Login — Open Modal", { providers: ["kakao(enabled)", "naver(disabled)", "google(disabled)"] });
  }, [show]);

  const onLogout = wrap("Logout", async () => {
    return await apiLogout();
  });

  const onProviderLogin = useCallback((provider: "kakao" | "naver" | "google") => {
    // 1) 이미 해당 계정으로 로그인되어 있으면 곧바로 컨티뉴(SSO/세션 여부 판단)
    // 2) 아니면 해당 프로바이더 OAuth 페이지로 이동
    // 여기선 간단히 redirect만 처리 (네이버/구글은 비활성 처리)
    switch (provider) {
      case "kakao":
        if (kakaoRedirectUrl) {
          window.location.replace(kakaoRedirectUrl);
        }
        break;
      case "naver":
      case "google":
        // 준비 전이므로 클릭 무시
        alert("아직 준비되지 않은 로그인입니다.");
        break;
    }
  }, [kakaoRedirectUrl]);

  const onRequestPatchRole = async () => {
    // 화면에서 모달을 직접 열지 않는다면: 라우팅/상태-setter를 호출
    // ex) setOpenRoleModal(true) 를 여기서 관리한다면 lift-up 필요
    // 만약 모달은 DevPanelMain에서 열면, 여기선 단순 no-op 또는 로그
    console.log("request to open PatchRole modal");
  };


  const onMyInfo = wrap("내 정보 조회", apiMyInfo);
  // 상품
  // TODO: 해당 부분은 임시로 api 요청을 전달하는 거짓된 API이기에 추후 삭제 예정
  const onCreateProduct = wrap("상품 등록 (stub)", apiMyInfo);
  const onListProducts = wrap("상품 리스트 보기 (stub)", apiMyInfo);
  const onListMyProducts = wrap("나의 상품 리스트 보기 (stub)", apiMyInfo);
  const onProductDetail = wrap("상품 1개 상세보기", apiMyInfo);

  // 주문
  const onOrderOne = wrap("상품 1개 주문", apiMyInfo);
  const onListMyOrders = wrap("나의 주문 내역 조회 (stub)", apiMyInfo);

  // 결제
  const onListPayments = wrap("결제 내역 조회", apiPaymentsMe);

  // 100회 주문 (동시성 제한) — 표준 API 사용으로 통일
  const onOrderHundred = useCallback(async () => {
    if (!confirm("정말 상품 1개를 100번 주문하시겠습니까? (개발 환경 전용)")) return;
    setLoading(true);

    try {
      const N = 100;
      const concurrency = 5;
      let success = 0;
      let fail = 0;

      // 각 워커가 "count번" 요청을 보내도록 구현
      const worker = async (count: number) => {
        // TODO: 나중에 apiOrderOne(...)으로 교체
        for (let i = 0; i < count; i++) {
          const resp = await apiMyInfo(); // 임시 더미 API
          if (resp.ok) success++;
          else fail++;
        }
      };

      const per = Math.floor(N / concurrency);
      const remainder = N % concurrency;

      await Promise.all(
          Array.from({ length: concurrency }, (_, i) =>
              worker(per + (i < remainder ? 1 : 0))
          ),
      );

      show("상품 1개를 100번 주문 (요약)", { total: N, success, fail });
    } catch (e: any) {
      show("상품 1개를 100번 주문 — ERROR", String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }, [show]);

  return {
    // 공통
    loading,
    output,

    // 로그인
    loginOpen,
    openLoginModal,
    closeLoginModal,
    onLogin,
    onLogout,
    onProviderLogin,

    // API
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
