import React from "react";
import ActionButton from "./ActionButton";
import styles from "./DevPanelMain.module.css";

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
        {/* 상단 40% */}
        <section className={styles.panelTop}>
          <div className={styles.panelTopInner}>
            <div className={styles.card}>
              <div className={styles.stickyStrip}>
                <h1 className={styles.title}>개발 테스트 환경</h1>
              </div>

              <div className={styles.buttons}>
                <ActionButton label="개인정보 조회" onClick={onMyInfo} loading={loading} />
                <ActionButton label="상품 1개 상세보기" onClick={onProductDetail} loading={loading} />
                <ActionButton label="상품 1개 주문" onClick={onOrderOne} loading={loading} />
                <ActionButton
                    label="상품 1개를 100번 주문"
                    onClick={onOrderHundred}
                    loading={loading}
                    emphasis
                />
                <ActionButton label="결제 내역 조회" onClick={onPayments} loading={loading} />
              </div>

              <p className={styles.note}>ENDPOINTS는 환경에 맞게 수정하세요.</p>
            </div>
          </div>
        </section>

        {/* 하단 40% */}
        <section className={styles.panelBottom}>
          <div className={styles.resultCard}>
            <h2 className={styles.resultHeading}>결과</h2>
            <pre className={styles.pre}>{output}</pre>
          </div>
        </section>
      </div>
  );
}
