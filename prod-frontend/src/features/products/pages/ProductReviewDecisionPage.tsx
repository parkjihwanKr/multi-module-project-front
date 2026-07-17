import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productBoxIcon from "../../../asset/icon/products/product-box.svg";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getProductDetail, type ProductDetail } from "../api/productDetails";
import { reviewProduct, type ProductReviewDecision } from "../api/productModeration";
import ProductReviewDecisionErrorModal from "../components/ProductReviewDecisionErrorModal";
import { toPublicProductImageUrl } from "../utils/productImage";

export default function ProductReviewDecisionPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    void authorize((accessToken) => getProductDetail(productId, accessToken))
      .then((result) => {
        if (isActive) setProduct(result);
      })
      .catch(() => {
        if (isActive) setProduct(null);
      });

    return () => {
      isActive = false;
    };
  }, [authorize, productId]);

  const decide = async (decision: ProductReviewDecision) => {
    if (!productId || isSubmitting) return;

    setIsSubmitting(true);
    setMessage("");
    try {
      await authorize((accessToken) => reviewProduct(accessToken, productId, decision));
      navigate("/products/reviews", { replace: true });
    } catch {
      setMessage("검수 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const imageUrl = toPublicProductImageUrl(product?.coverImageKey);
  const productImageKeys = product
    ? Array.from(new Set([product.coverImageKey, ...product.imageKeys].filter(Boolean)))
    : [];

  return (
    <SiteLayout>
      <section className="promotion-create-page product-review-decision-page" aria-labelledby="product-review-decision-title">
        <header className="promotion-create-header">
          <div>
            <p>상품 &gt; 상품 검수</p>
            <div className="promotion-create-title-row">
              <h1 id="product-review-decision-title">상품 검수 처리</h1>
            </div>
          </div>
        </header>

        {product ? (
          <div className="promotion-create-layout">
            <div className="promotion-create-fields">
              <FormSection number={1} title="기본 정보">
                <label className="promotion-create-field">
                  <span>상품명</span>
                  <input value={product.title} disabled />
                </label>
                <label className="promotion-create-field">
                  <span>상품 설명</span>
                  <textarea value={product.detail} rows={4} disabled />
                </label>
                <div className="product-form-two-column">
                  <label><span>카테고리</span><input value={product.category} disabled /></label>
                  <label><span>판매 상태</span><input value={product.status} disabled /></label>
                </div>
              </FormSection>

              <FormSection number={2} title="상품 정보">
                <div className="product-form-two-column">
                  <label><span>판매가</span><input value={`${product.price.toLocaleString("ko-KR")}원`} disabled /></label>
                  <label><span>색상</span><input value={product.color} disabled /></label>
                  <label><span>사이즈</span><input value={product.size} disabled /></label>
                  <label><span>판매자</span><input value={product.ownerNickname} disabled /></label>
                </div>
              </FormSection>

              <FormSection number={3} title="상품 이미지 및 인증 자료">
                <div className="product-review-readonly-list">
                  <strong>상품 이미지</strong>
                  {productImageKeys.length ? (
                    <div className="product-review-image-gallery">
                      {productImageKeys.map((imageKey, index) => {
                        const imageSource = toPublicProductImageUrl(imageKey);

                        return imageSource ? (
                          <img key={imageKey} src={imageSource} alt={`${product.title} 이미지 ${index + 1}`} />
                        ) : (
                          <span key={imageKey} className="product-review-image-fallback">{product.imageLabels[index] ?? product.imageLabel}</span>
                        );
                      })}
                    </div>
                  ) : <span>등록된 이미지가 없습니다.</span>}
                </div>
                <div className="product-review-readonly-list">
                  <strong>인증 자료</strong>
                  <span>별도의 페이지에서 확인 가능합니다.</span>
                </div>
              </FormSection>
            </div>

            <aside className="promotion-create-sidebar">
              <section className="promotion-create-preview">
                <h2>상품 요약</h2>
                <div className="product-form-preview-visual">
                  {imageUrl ? <img src={imageUrl} alt="" /> : <img src={productBoxIcon} alt="" aria-hidden="true" />}
                  <strong>{product.title}</strong>
                  <span>{product.category}</span>
                </div>
                <dl>
                  <div><dt>판매가</dt><dd>{product.price.toLocaleString("ko-KR")}원</dd></div>
                  <div><dt>색상 / 사이즈</dt><dd>{product.color} / {product.size}</dd></div>
                  <div><dt>판매자</dt><dd>{product.ownerNickname}</dd></div>
                </dl>
                <div className="product-form-selected-tags">
                  {product.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </section>
              <div className="product-review-decision-actions">
                <button type="button" className="promotion-create-submit" disabled={isSubmitting} onClick={() => void decide("approve")}>
                  {isSubmitting ? "처리 중" : "승인"}
                </button>
                <button type="button" className="product-review-reject-button" disabled={isSubmitting} onClick={() => void decide("reject")}>
                  거절
                </button>
              </div>
            </aside>
          </div>
        ) : <p role="status">상품 정보를 불러오고 있습니다.</p>}
        {message ? <ProductReviewDecisionErrorModal message={message} onClose={() => setMessage("")} /> : null}
      </section>
    </SiteLayout>
  );
}
