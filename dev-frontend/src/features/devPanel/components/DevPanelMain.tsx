import ActionButton from "./ActionButton";
import styles from "./DevPanelMain.module.css";
import {useState} from "react";
import PatchMyInfoModal from "./users/PatchMyInfoModal.tsx";
import PatchMyRoleModal from "./users/PatchMyRoleModal.tsx";
import CreateProductModal from "@/features/devPanel/components/products/CreateProductModal.tsx";

type Props = {
  loading: boolean;
  output: string;
  onMyInfo: () => void;
  onRequestPatchRole: () => void;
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
                                       onCreateProduct,
                                       onListMyProducts,
                                       onListProducts,
                                       onProductDetail,
                                       onOrderOne,
                                       onOrderHundred,
                                       onListMyOrders,
                                       onListPayments
                                     }: Props) {
  const [openMyInfoModal, setOpenMyInfoModal] = useState(false);
  const [openRoleModal, setOpenRoleModal] = useState(false);
  const [openCreateProductModal, setOpenCreateProductModal] = useState(false);
  const goProductsPage = "/products";
  const goMyProductPage = "/my-products";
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
                <ActionButton label="개인정보 수정" onClick={() => setOpenMyInfoModal(true)} />
                <PatchMyInfoModal
                    open={openMyInfoModal}
                    onClose={() => setOpenMyInfoModal(false)}
                    onSuccess={(user: unknown) => console.log("업데이트 완료:", user)}
                />
                <ActionButton label="나의 권한 변경 요청" onClick={() => setOpenRoleModal(true)} />
                <PatchMyRoleModal
                    open={openRoleModal}
                    onClose={() => setOpenRoleModal(false)}
                    onSuccess={()=> {onMyInfo();}}
                />
                <ActionButton label="관리자 상품 생성" onClick={() => setOpenCreateProductModal(true)}/>
                <CreateProductModal
                    open={openCreateProductModal}
                    onClose={() => setOpenCreateProductModal(false)}
                    onSuccess={() => {}}
                />
                <ActionButton label="모든 상품 페이지 보기" onClick={onListProducts} loading={loading}/>
                <ActionButton label="나의 상품 리스트 보기" onClick={onListMyProducts} loading={loading}/>
                <ActionButton label="상품 1개 상세보기" onClick={onProductDetail} loading={loading}/>
                <ActionButton label="상품 주문" onClick={onCreateProduct} loading={loading}/>
                <ActionButton label="내가 주문한 상품 페이지 보기" onClick={onListProducts} loading={loading}/>
                <ActionButton label="상품 1개 주문" onClick={onOrderOne} loading={loading}/>
                <ActionButton
                    label="상품 1개를 100번 주문"
                    onClick={onOrderHundred}
                    loading={loading}
                />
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
