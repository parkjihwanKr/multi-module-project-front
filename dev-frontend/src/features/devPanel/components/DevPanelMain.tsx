// src/features/devPanel/components/DevPanelMain.tsx
import React from "react";
import ActionButton from "./ActionButton";

type Props = {
  loading: boolean;
  output: string;
  onMyInfo: () => void;
  onProductDetail: () => void;
  onOrderOne: () => void;
  onOrderHundred: () => void;
  onPayments: () => void;
};

export default function DevPanelMain({
                                       loading,
                                       output,
                                       onMyInfo,
                                       onProductDetail,
                                       onOrderOne,
                                       onOrderHundred,
                                       onPayments,
                                     }: Props) {
  return (
      <div className="grid h-full grid-rows-[1fr_1fr]">
        {/* 상단 40%: 개발 테스트 패널 */}
        <section className="min-h-0 p-4=2 overflow-hidden flex items-stretch justify-center">
          <div className="h-full w-full max-w-4xl">
            <div
                className="h-full rounded-2xl border border-zinc-800 bg-zinc-900/60 shadow p-6 md:p-8 overflow-auto">
              <div
                  className="sticky top-0 z-20 -mx-6 md:-mx-8 h-16 px-6 md:px-8
             flex items-center justify-center
             bg-zinc-900/80 supports-[backdrop-filter]:bg-zinc-900/60 backdrop-blur
             border-b border-zinc-800"
              >
                <h1 className="text-xl md:text-4xl font-semibold text-zinc-100">
                  개발 테스트 환경
                </h1>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                <ActionButton label="개인정보 조회" onClick={onMyInfo} loading={loading}/>
                <ActionButton label="상품 1개 상세보기" onClick={onProductDetail} loading={loading}/>
                <ActionButton label="상품 1개 주문" onClick={onOrderOne} loading={loading}/>
                <ActionButton
                    label="상품 1개를 100번 주문"
                    onClick={onOrderHundred}
                    loading={loading}
                />
                <ActionButton label="결제 내역 조회" onClick={onPayments} loading={loading}/>
              </div>
              <p className="text-xs text-zinc-400 mt-3 text-center">
                ENDPOINTS는 환경에 맞게 수정하세요.
              </p>
            </div>
          </div>
        </section>

        {/* 하단 40%: 결과 패널 */}
        <section className="min-h-0 p-4 overflow-hidden">
          <div
              className="h-full max-w-4xl mx-auto rounded-2xl border border-zinc-800 bg-zinc-900/60 shadow p-4 md:p-6 flex flex-col">
            <h2 className="text-2xl md:text-2xl font-bold text-zinc-100 tracking-tight mb-4 text-center">
              결과
            </h2>
            <pre className="flex-1 min-h-0 overflow-auto text-sm
                          bg-zinc-950 border border-zinc-800 rounded-xl p-4
                          whitespace-pre-wrap break-all text-zinc-100">
{output}
          </pre>
          </div>
        </section>
      </div>
  );
}
