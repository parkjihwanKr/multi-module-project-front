// src/features/product/components/products/ProductDetails.tsx
import {useEffect, useMemo, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {useProductDetails} from "./hooks/useProductDetails";
import {useImagePager} from "./hooks/useImagePager";
import {statusToLabel} from "./constants/status";
import {useMeStore} from "../../store/meStore.ts";
import {normalizeCdnUrl} from "./utils/normalizeCdnUrl";
import MediaPanel from "./MediaPanel.tsx";
import DetailsSidebar from "./DetailsSidebar.tsx";
import CertificateSection from "./CertificateSection.tsx";
import DeleteProductModal from "./DeleteProductModal.tsx";
import {apiDeleteProduct} from "../../api/products/products.ts";
import type {Provider} from "../orders/SelectProviderModal";
import {apiPrepareOrder} from "../../api/orders/orders.ts";
import OverwriteOrderModal from "@/features/devPanel/components/orders/OverwriteOrderModal";

export default function ProductDetails({ id }: { id?: string }) {
  const params = useParams();
  const navigate = useNavigate();
  const effectiveId = id ?? params.id;

  const { data, loading, error } = useProductDetails(effectiveId);

  const { me, refreshMe } = useMeStore();
  useEffect(() => {
    if (!me) refreshMe().catch(() => void 0);
  }, [me, refreshMe]);

  const isOwner = !!data?.isOwner;
  const canSeeCertificates = !!data?.isOwner || !!data?.certVisibility;

  const coverArg = useMemo(
      () => normalizeCdnUrl(data?.coverImageUrl ?? data?.coverImageKey ?? null),
      [data?.coverImageUrl, data?.coverImageKey]
  );

  const imagesArg = useMemo(() => {
    const urls = (data?.imageUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.imageKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.imageUrls, data?.imageKeyList]);

  const certificateUrls = useMemo(() => {
    const urls = (data?.certificateUrls ?? [])
    .map((u) => normalizeCdnUrl(u))
    .filter(Boolean) as string[];
    if (urls.length > 0) return urls;
    return (data?.certificateKeyList ?? [])
    .map((k) => normalizeCdnUrl(k))
    .filter(Boolean) as string[];
  }, [data?.certificateUrls, data?.certificateKeyList]);

  const { allImages, index, prev, next, indicator } = useImagePager(
      coverArg,
      imagesArg
  );

  const statusText = useMemo(() => statusToLabel(data?.status), [data?.status]);

  const PANEL_HEIGHT = 520;

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [showOverwriteOrderModal, setShowOverwriteOrderModal] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    qty: number;
    provider: Provider;
    productId: string;
  } | null>(null);

  const handleEdit = () => {
    if (!data?.id) return;
    navigate(`/products/${data.id}/edit`);
  };

  const handleDeleteClick = () => {
    if (!data?.id) return;
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!data?.id) return;
    try {
      await apiDeleteProduct(data.id);
      setShowDeleteModal(false);
      navigate("/my-products");
    } catch (e: any) {
      console.log(e?.message ?? "상품 삭제에 실패했습니다.");
    }
  };

  const handleOrder = async (qty: number, provider: Provider) => {
    if (provider !== "TOSS") return;

    if (!data?.id || !data?.price) {
      alert("상품 정보가 올바르지 않습니다.");
      return;
    }

    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY as string | undefined;
    if (!clientKey) {
      console.error("VITE_TOSS_CLIENT_KEY 가 설정되지 않았습니다.");
      alert("결제 설정이 올바르지 않습니다. (clientKey 누락)");
      return;
    }

    const tossPaymentsFactory = (window as any).TossPayments;
    if (typeof tossPaymentsFactory !== "function") {
      alert("TossPayments 스크립트가 로드되지 않았습니다.");
      return;
    }

    const tossPayments = tossPaymentsFactory(clientKey);

    try {
      // 처음 prepare 호출 — 옵션 사용 방식으로 변경
      const resp = await apiPrepareOrder({
        productId: data.id,
        overwriteExisting: "false",           // 처음엔 항상 false
        price: String(data.price),            // productPrice / number -> string
        quantity: String(qty),                // number -> string
      });

      if (resp.status !== 200 || !resp.data) {
        alert("주문 준비에 실패했습니다. 잠시 후 다시 시도해주세요.");
        return;
      }

      if (resp.data.orderStatus !== "PREPARE") {
        alert("해당 주문은 결제 대기 상품이 아닙니다.");
        return;
      }

      const overwriteExisting = resp.data.overwriteExisting;

      if (overwriteExisting) {
        setPendingOrder({
          qty,
          provider,
          productId: data.id,
        });
        setShowOverwriteOrderModal(true);
        return;
      }

      const orderId = resp.data.id;
      const idempotencyKey = resp.data.idempotencyKey ?? "";
      const amount = data.price * qty;
      const orderName = data.name ?? "상품";

      await tossPayments.requestPayment("카드", {
        amount,
        orderId,
        orderName,
        successUrl:
            `${window.location.origin}/payments/toss/success` +
            `?productId=${encodeURIComponent(data.id)}` +
            `&qty=${qty}` +
            `&idempotencyKey=${encodeURIComponent(idempotencyKey)}`,
        failUrl: `${window.location.origin}/payments/toss/fail`,
      });
    } catch (e) {
      console.error("Toss 결제 요청 실패:", e);
    }
  };

  const handleOverwriteConfirm = async () => {
    if (!pendingOrder || !data) return;

    const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY as string | undefined;
    if (!clientKey) return;
    const tossPaymentsFactory = (window as any).TossPayments;
    const tossPayments = tossPaymentsFactory(clientKey);

    try {
      const { qty, productId } = pendingOrder;

      // overwrite prepare 호출 — 옵션 방식 적용됨
      const resp = await apiPrepareOrder({
        productId,
        overwriteExisting: "true",            // overwrite 플래그 켜기
        price: String(data.price),            // 동일하게 price/qty 전달
        quantity: String(qty),
      });

      if (resp.status !== 200 || !resp.data) {
        alert("새 주문 생성에 실패했습니다.");
        return;
      }

      const orderId = resp.data.id;
      const idempotencyKey = resp.data.idempotencyKey ?? "";
      const amount = data.price * qty;
      const orderName = data.name ?? "상품";

      setShowOverwriteOrderModal(false);
      setPendingOrder(null);

      await tossPayments.requestPayment("카드", {
        amount,
        orderId,
        orderName,
        successUrl:
            `${window.location.origin}/payments/toss/success` +
            `?productId=${encodeURIComponent(productId)}` +
            `&qty=${qty}` +
            `&idempotencyKey=${encodeURIComponent(idempotencyKey)}`,
        failUrl: `${window.location.origin}/payments/toss/fail`,
      });
    } catch (e) {
      console.error("overwrite 주문 처리 실패:", e);
    }
  };

  const handleOverwriteCancel = () => {
    setShowOverwriteOrderModal(false);
    setPendingOrder(null);
  };

  return (
      <section className="relative min-h-screen overflow-y-auto">
        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="mb-4">
            <h1 className="text-2xl md:text-3xl font-bold text-center">
              {data?.name ??
                  (loading
                      ? "로딩 중..."
                      : error
                          ? "상품을 찾을 수 없음"
                          : "상품")}
            </h1>
            <div className="mt-1 text-center text-xs text-gray-400">
              {data?.updatedAt
                  ? new Date(data.updatedAt).toLocaleString()
                  : null}
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 xl:col-span-8 2xl:col-span-8">
              <MediaPanel
                  height={PANEL_HEIGHT}
                  images={allImages}
                  index={index}
                  onPrev={prev}
                  onNext={next}
                  indicator={indicator}
                  loading={loading}
                  alt={data?.name ?? "상품 이미지"}
              />
            </div>

            <div className="lg:col-span-4 xl:col-span-4 2xl:col-span-4 h-full">
              <DetailsSidebar
                  height={PANEL_HEIGHT}
                  productName={data?.name ?? ""}
                  statusText={statusText ?? undefined}
                  ownerNickname={data?.ownerNickname}
                  unitPrice={data?.price ?? null}
                  stock={data?.quantity ?? null}
                  isOwner={isOwner}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                  onOrder={handleOrder}
              />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8">
          <h2 className="text-lg font-semibold mb-3">설명</h2>
          <div className="border rounded-xl p-4 min-h-24 whitespace-pre-wrap text-sm">
            {loading ? "불러오는 중..." : data?.description || "설명이 없습니다."}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12">
          <CertificateSection
              visible={canSeeCertificates}
              isOwner={isOwner}
              certVisibility={data?.certVisibility}
              urls={certificateUrls}
          />
        </div>

        {!loading && error && (
            <div className="mx-auto w-full max-w-[1920px] 2xl:max-w-[2160px] px-10 2xl:px-12 mt-8 border border-red-300 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              상세 정보를 불러오지 못했습니다.
            </div>
        )}

        <DeleteProductModal
            open={showDeleteModal}
            productName={data?.name ?? ""}
            onCancel={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteConfirm}
        />

        <OverwriteOrderModal
            open={showOverwriteOrderModal}
            onCancel={handleOverwriteCancel}
            onConfirm={handleOverwriteConfirm}
        />
      </section>
  );
}
