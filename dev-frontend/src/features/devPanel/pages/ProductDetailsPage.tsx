import {useParams} from "react-router-dom";
import ProductDetails from "../../devPanel/components/products/ProductDetails.tsx";
import Header from "../../devPanel/common/Header.tsx";
import Footer from "../../devPanel/common/Footer.tsx";
import AppLayout from "../../devPanel/layouts/AppLayout.tsx";
import {useDevPanel} from "@/features/devPanel/hooks/useDevPanel.ts";

export default function ProductDetailsPage() {
  const { onLogin, onLogout } = useDevPanel();
  const { id } = useParams<{ id: string }>();
  return (
      <AppLayout header={
        <Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <ProductDetails
            id={id}
        />
      </AppLayout>
  );
}