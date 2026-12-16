import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import editIcon from "../../../asset/icon/promotion/detail-edit.svg";
import trashIcon from "../../../asset/icon/common/trash.svg";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import HeaderModal from "../../../components/header/HeaderModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMyCommerceCatalogSummaryPage } from "../api/getCommerceCatalogSummaryPage";
import { softDeleteProduct } from "../api/productModeration";
import ProductPreviewGrid from "../components/ProductPreviewGrid";
import { PRODUCTS_PER_PAGE } from "../constants/productPage";
import type { ProductStatusCode, ProductSummary } from "../types";
import { fillProductGridItems } from "../utils/productGridPlaceholders";

const statusOptions: CommerceSelectOption<ProductStatusCode>[] = [
  { label: "판매 중", value: "ON_SALE" },
  { label: "판매 예정", value: "COMING_SOON" },
  { label: "품절", value: "SOLD_OUT" },
  { label: "심사 대기", value: "REVIEW_PENDING" },
  { label: "반려", value: "REJECTED" },
  { label: "활성", value: "ACTIVE" },
  { label: "삭제", value: "DELETED" },
];

export default function MyProductsPage() {
  const { authStatus, authorize } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState<ProductStatusCode>("ON_SALE");
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [productToDelete, setProductToDelete] = useState<ProductSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState("");
  const currentCursor = cursorByPage[currentPage] ?? null;
  const totalPages = Math.max(1, currentPage + (hasMore ? 1 : 0));
  const gridProducts = fillProductGridItems(products);

  useEffect(() => {
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  }, [status]);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setProducts([]);
      setHasMore(false);
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setErrorMessage("");

    void authorize((accessToken) =>
      getMyCommerceCatalogSummaryPage(accessToken, {
        cursor: currentCursor,
        size: PRODUCTS_PER_PAGE,
        status,
        type: "ALL",
      }),
    )
      .then((page) => {
        if (!isActive) return;
        setProducts(page.items);
        setHasMore(page.hasMore);
        setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        if (!isActive) return;
        setProducts([]);
        setHasMore(false);
        setErrorMessage("나의 상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, currentCursor, currentPage, status]);

  const closeDeleteModal = () => {
    if (!isDeleting) {
      setProductToDelete(null);
      setDeleteErrorMessage("");
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete || isDeleting) return;

    setIsDeleting(true);
    setDeleteErrorMessage("");
    try {
      await authorize((accessToken) => softDeleteProduct(accessToken, productToDelete.id));
      setProducts((current) => current.filter((product) => product.id !== productToDelete.id));
      setProductToDelete(null);
    } catch (error) {
      setDeleteErrorMessage(
        error instanceof Error && error.message.trim()
          ? error.message
          : "상품 삭제에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="products-page product-discovery-page" aria-labelledby="my-products-title">
        <header className="product-discovery-title-row">
          <div>
            <h1 id="my-products-title">나의 상품</h1>
            <p>등록한 상품과 판매 상태를 관리합니다.</p>
          </div>
          <CommerceSelect
            ariaLabel="나의 상품 판매 상태 필터"
            className="my-products-status-filter"
            options={statusOptions}
            value={status}
            onChange={setStatus}
          />
        </header>
        {isLoading ? <p role="status">나의 상품을 불러오고 있습니다.</p> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        {!isLoading && !errorMessage && products.length === 0 ? <p role="status">선택한 상태의 상품이 없습니다.</p> : null}
        <ProductPreviewGrid
          products={gridProducts}
          renderAction={(product) => (
            <div className="product-card-management-actions">
              <Link
                className="product-card-edit-button"
                to={`/products/my/${product.id}/edit`}
                state={{ product }}
                aria-label={`${product.title} 수정`}
              >
                <img src={editIcon} alt="" aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="product-card-edit-button product-card-delete-button"
                aria-label={`${product.title} 삭제`}
                onClick={() => {
                  setDeleteErrorMessage("");
                  setProductToDelete(product);
                }}
              >
                <img src={trashIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          )}
        />
        <Pagination
          ariaLabel="나의 상품 페이지 이동"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
        {productToDelete ? (
          <HeaderModal labelledBy="my-product-delete-title" onClose={closeDeleteModal}>
            <header className="header-modal-header">
              <h2 id="my-product-delete-title">상품 삭제</h2>
              <button type="button" aria-label="상품 삭제 확인 닫기" disabled={isDeleting} onClick={closeDeleteModal}>
                <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
              </button>
            </header>
            <div className="header-modal-content">
              <p className="modal-center-message"><strong>{productToDelete.title}</strong>을(를) 삭제하시겠습니까?</p>
              {deleteErrorMessage ? <p className="promotion-form-message" role="alert">{deleteErrorMessage}</p> : null}
              <div className="modal-action-row">
                <button type="button" disabled={isDeleting} onClick={() => void confirmDelete()}>
                  {isDeleting ? "삭제 중" : "확인"}
                </button>
                <button type="button" disabled={isDeleting} onClick={closeDeleteModal}>취소</button>
              </div>
            </div>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}
