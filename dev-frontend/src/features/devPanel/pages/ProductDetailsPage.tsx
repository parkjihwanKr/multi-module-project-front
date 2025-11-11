import {useParams} from "react-router-dom";
import ProductDetails from "../../devPanel/components/products/ProductDetails";
import Header from "../../devPanel/common/Header";
import Footer from "../../devPanel/common/Footer";
import AppLayout from "../../devPanel/layouts/AppLayout";
import {useDevPanel} from "../../devPanel/hooks/useDevPanel";
import ScrollToTopButton from "../../devPanel/components/common/ScrollToTopButton";

export default function ProductDetailsPage() {
  const { onLogin, onLogout } = useDevPanel();
  const { id } = useParams<{ id: string }>();
  return (
      <AppLayout header={
        <Header onLogin={onLogin} onLogout={onLogout} />} footer={<Footer />}>
        <ProductDetails
            id={id}
        />
        <ScrollToTopButton threshold={200} />
      </AppLayout>
  );
}