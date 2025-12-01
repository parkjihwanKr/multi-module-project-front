// src/features/devPanel/pages/TossPaymentSuccessPage.tsx
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiCreateOrder, OrderCreateInput } from "@/features/devPanel/api";

export default function TossPaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const paymentKey = searchParams.get("paymentKey");
      const orderId = searchParams.get("orderId");
      const amountStr = searchParams.get("amount");
      const productId = searchParams.get("productId"); // successUrl에서 붙여준 값
      const qtyStr = searchParams.get("qty") ?? searchParams.get("quantity");

      // 1) 기본 파라미터 검증
      if (!paymentKey || !orderId || !amountStr) {
        setErrorMsg("결제 정보가 올바르지 않습니다. (paymentKey / orderId / amount 누락)");
        setLoading(false);
        return;
      }

      const amount = Number(amountStr);
      const quantity = qtyStr ? Number(qtyStr) : 1;

      if (Number.isNaN(amount) || amount <= 0) {
        setErrorMsg("결제 금액이 올바르지 않습니다.");
        setLoading(false);
        return;
      }

      // productId는 서버에서 orderId → prepare 조회로 복구할 수 있다면 필수는 아님
      if (!productId) {
        console.warn("[TossSuccess] productId가 쿼리 파라미터에 없습니다. 서버에서 orderId로 복구해야 합니다.");
      }

      try {
        setLoading(true);

        const input: OrderCreateInput = {
          orderId,                // 토스 요청 시 사용했던 주문 ID (우리 쪽 기준)
          productId,              // 없으면 서버에서 orderId → prepare로 복구
          paymentKey,             // Toss successUrl 에서 받은 값
          amount,                 // 결제 금액
          quantity,               // 구매 수량
          paymentMethod: "CARD",  // 필요하면 successUrl 추가 파라미터/서버 응답으로 교체
          paymentProvider: "TOSS",
          memo: "TOSS 결제 성공 후 생성된 주문입니다.",
        } as OrderCreateInput;

        const resp = await apiCreateOrder(input);

        if (!resp.ok) {
          console.error("[TossSuccess] createOrder 실패:", resp);
          setErrorMsg("주문 생성에 실패했습니다. 관리자에게 문의해주세요.");
          setLoading(false);
          return;
        }

        // 성공 처리
        setLoading(false);

        // 3) 최종적으로 상품 상세 페이지로 이동
        if (productId) {
          navigate(`/products/${productId}`, { replace: true });
        } else {
          // productId가 없으면 목록으로 fallback
          navigate("/products", { replace: true });
        }
      } catch (e) {
        console.error("[TossSuccess] createOrder 예외:", e);
        setErrorMsg("결제 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        setLoading(false);
      }
    })();
  }, [searchParams, navigate]);

  return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 shadow-lg p-6">
          <h1 className="text-xl md:text-2xl font-bold text-center text-gray-900 dark:text-gray-100 mb-4">
            결제 결과 확인 중...
          </h1>

          {loading && (
              <p className="text-center text-gray-600 dark:text-gray-300">
                잠시만 기다려주세요. 결제 정보를 확인하고 있습니다.
              </p>
          )}

          {!loading && !errorMsg && (
              <p className="text-center text-green-600 dark:text-green-400 font-medium">
                해당 상품의 주문 신청이 접수되었습니다.
              </p>
          )}

          {!loading && errorMsg && (
              <div className="space-y-3">
                <p className="text-center text-red-600 dark:text-red-400 font-medium">
                  {errorMsg}
                </p>
                <div className="flex justify-center gap-2">
                  <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="px-4 py-2 text-sm rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200"
                  >
                    뒤로 가기
                  </button>
                  <button
                      type="button"
                      onClick={() => navigate("/products")}
                      className="px-4 py-2 text-sm rounded-md bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                  >
                    상품 목록으로
                  </button>
                </div>
              </div>
          )}
        </div>
      </div>
  );
}
