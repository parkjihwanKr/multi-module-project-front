// src/features/product/pages/ProductEditPage.tsx
import {useParams} from "react-router-dom";
import Header from "../components/common/Header.tsx";
import Footer from "../components/common/Footer.tsx";
import AppLayout from "../../devPanel/layouts/AppLayout";
import {useDevPanel} from "../../devPanel/hooks/useDevPanel";
import ScrollToTopButton from "../../devPanel/components/common/ScrollToTopButton";
import ProductEdit from "../components/products/ProductEdit";

export default function ProductEditPage() {
  const { onLogin, onLogout } = useDevPanel();
  const { id } = useParams<{ id: string | undefined}>();

  return (
      <AppLayout header={<Header onLogin={onLogin} onLogout={onLogout}/>} footer={<Footer/>}>
        <div className="w-full px-0 pt-12 md:pt-16 pb-12">
          <ProductEdit id={id}/>
        </div>
        <ScrollToTopButton threshold={200}/>
      </AppLayout>
  );
}
