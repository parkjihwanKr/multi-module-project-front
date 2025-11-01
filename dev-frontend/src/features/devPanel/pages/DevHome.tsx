import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import DevPanelMain from "../components/DevPanelMain";
import {useDevPanel} from "../hooks/useDevPanel";
import {useNavigate} from "react-router-dom";

export default function DevHome() {
  const {
    loading,
    output,
    onLogin,
    onLogout,
    onMyInfo,
    onRequestPatchRole,
    onCreateProduct,
    onProductDetail,
    onOrderOne,
    onOrderHundred,
    onListPayments
  } = useDevPanel();

  const navigate = useNavigate();

  /** 코드 자체의 설정에는 문제가 없는데, AppLayout.tsx에서
   * IDE 자체에서 해당 부분을 JSX 라이브러리 문법에 어긋난다는
   * 에러를 내는데, 해당 부분 자체는 문제가 없음으로 냅둠.
   */
  return (
      <AppLayout header={
        <Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <DevPanelMain
            loading={loading}
            output={output}
            onMyInfo={onMyInfo}
            onRequestPatchRole={onRequestPatchRole}
            onCreateProduct={onCreateProduct}
            onListMyProducts={() => navigate("/my-products")}
            onListProducts={() => navigate("/products")}
            /** 임시 추가 */
            onListMyOrders={() => navigate("/my-products")}
            onProductDetail={onProductDetail}
            onOrderOne={onOrderOne}
            onOrderHundred={onOrderHundred}
            onListPayments={onListPayments}
        />
      </AppLayout>
  );
}
