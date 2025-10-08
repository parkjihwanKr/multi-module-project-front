import ActionButton from "./ActionButton";
import styles from "./DevPanelMain.module.css";
import {useState} from "react";

type Props = {
  loading: boolean;
  output: string;
  onMyInfo: () => void;
  onUpdateMyInfo: () => void;
  onProductDetail: () => void;
  onCreateProduct: () => void;
  onListMyProducts: () => void;
  onListProducts: () => void;
  onOrderOne: () => void;
  onOrderHundred: () => void;
  onListMyOrders: () => void;
  onListPayments: () => void;
};

export default function DevPanelMain({
                                       loading,
                                       output,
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
                                     }: Props) {
  const [open, setOpen] = useState(false);
  return (
      <div className="grid h-full grid-rows-[1fr_1fr]">
        {/* 상단 40% */}
        <section className={styles.panelTop}>
          <div className={styles.panelTopInner}>
            <div className={styles.stickyStrip}>
              <h1 className={styles.title}>개발 테스트 환경</h1>
            </div>
            <div className={styles.card}>
              <div className={styles.buttons}>
                <ActionButton label="개인정보 조회" onClick={onMyInfo} loading={loading}/>
                <ActionButton label="개인정보 수정" onClick={() => setOpen(true)} />
                <UpdateMyInfoModal
                    open={open}
                    onClose={() => setOpen(false)}
                    onSuccess={(user) => console.log("업데이트 완료:", user)}
                    initial={{}} // 기존 값을 알고 있으면 { id, address, phoneNumber }로 채워 넣으세요.
                />
                <ActionButton label="상품 1개 상세보기" onClick={onProductDetail} loading={loading}/>
                <ActionButton label="상품 1개 주문" onClick={onCreateProduct} loading={loading}/>
                <ActionButton label="나의 상품 리스트 보기" onClick={onListMyProducts} loading={loading}/>
                <ActionButton label="모든 상품 페이지 보기" onClick={onListMyOrders} loading={loading}/>
                <ActionButton label="상품 1개 주문" onClick={onOrderOne} loading={loading}/>
                <ActionButton
                    label="상품 1개를 100번 주문"
                    onClick={onOrderHundred}
                    loading={loading}
                />
                <ActionButton label="내가 주문한 상품 페이지 보기" onClick={onListProducts} loading={loading}/>
                <ActionButton label="결제 내역 조회" onClick={onListPayments} loading={loading}/>
              </div>
              <p className={styles.note}></p>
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
