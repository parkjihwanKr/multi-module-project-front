import React from "react";
import AppLayout from "../layouts/AppLayout";
import Header from "../common/Header";
import Footer from "../common/Footer";
import DevPanelMain from "../components/DevPanelMain";
import { useDevPanel } from "../hooks/useDevPanel";

export default function DevHome() {
  const {
    loading,
    output,
    onLogout,
    onMyInfo,
    onProductDetail,
    onOrderOne,
    onOrderHundred,
    onPayments,
  } = useDevPanel();

  return (
      <AppLayout header={<Header onLogout={onLogout} />} footer={<Footer />}>
        <DevPanelMain
            loading={loading}
            output={output}
            onMyInfo={onMyInfo}
            onProductDetail={onProductDetail}
            onOrderOne={onOrderOne}
            onOrderHundred={onOrderHundred}
            onPayments={onPayments}
        />
      </AppLayout>
  );
}
