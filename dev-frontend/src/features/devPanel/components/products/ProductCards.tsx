import { statusBadgeClass, statusToLabel } from "./constants/status";
import { toPublicUrl } from "./lib/toPublicUrl";

type Props = {
  items: Array<{
    id: string;
    name?: string;
    description?: string;
    price?: number;
    quantity?: number;
    image?: string | null;
    status?: string;
  }>;
  onItemClick?: (id: string) => void;
  canManage?: boolean;
};

export default function ProductCards({ items, onItemClick, canManage }: Props) {
  return (
      <div className="grid grid-cols-5 gap-4">
        {items.map((p) => {
          const isPlaceholder =
              typeof p.id === "string" && p.id.startsWith("__placeholder__");

          const priceText =
              typeof p.price === "number"
                  ? `${p.price?.toLocaleString?.() ?? p.price} 원`
                  : "알 수 없음";
          const qtyText = p?.quantity != null ? String(p.quantity) : "알 수 없음";
          const altText = p?.name ? String(p.name) : "상품 이미지";

          const statusText = statusToLabel(p.status);

          const imageUrl = toPublicUrl(p.image ?? null);

          return (
              <div
                  key={p.id}
                  className={[
                    "border rounded-xl p-3 flex flex-col gap-2 hover:shadow transition",
                    "cursor-default",
                  ].join(" ")}
                  onClick={() => !isPlaceholder && onItemClick?.(p.id)}
                  aria-disabled={isPlaceholder}
              >
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={altText}
                        className="w-full h-32 object-cover rounded-md"
                    />
                ) : (
                    <div
                        className="w-full h-32 rounded-md border flex
                      items-center justify-center text-xs text-gray-500"
                    >
                      아직 상품 준비 중입니다.
                    </div>
                )}

                <div className="flex-1">
                  <div className="font-semibold truncate">{p.name ?? ""}</div>
                  <div className="text-xs text-gray-500 line-clamp-2">
                    {p.description ?? ""}
                  </div>
                </div>

                <div className="text-sm space-y-1">
                  {canManage && (
                      <div className="flex items-center justify-between">
                        <span>상태</span>
                        <span
                            className={[
                              "px-2 py-0.5 border rounded text-xs font-medium",
                              statusBadgeClass(p.status),
                            ].join(" ")}
                            title={p.status || ""}
                        >
                    {statusText}
                  </span>
                      </div>
                  )}
                  <div className="flex justify-between">
                    <span>가격</span>
                    <strong>{priceText}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>수량</span>
                    <strong>{qtyText}</strong>
                  </div>
                </div>

                <button
                    className="mt-1 px-2 py-1 border rounded disabled:opacity-50"
                    disabled={isPlaceholder}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isPlaceholder) onItemClick?.(p.id);
                    }}
                >
                  {isPlaceholder ? "준비 중" : "상세보기"}
                </button>
              </div>
          );
        })}
      </div>
  );
}
