import { Link } from "react-router-dom";
import Checkbox from "../../../components/Checkbox";
import checkIcon from "../../../asset/icon/common/check.svg";
import minusIcon from "../../../asset/icon/common/minus.svg";
import plusIcon from "../../../asset/icon/common/plus.svg";
import trashIcon from "../../../asset/icon/common/trash.svg";
import uncheckIcon from "../../../asset/icon/common/uncheck.svg";
import type { CartItem } from "../types";
import { formatCartPrice } from "./formatCartPrice";

type CartItemListProps = {
  items: CartItem[];
  selectedItemIds: string[];
  onClearVisibleSelected: () => void;
  onDeleteSelected: () => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onSelectVisible: () => void;
  onToggleSelected: (itemId: string) => void;
};

export default function CartItemList({
  items,
  selectedItemIds,
  onClearVisibleSelected,
  onDeleteSelected,
  onQuantityChange,
  onSelectVisible,
  onToggleSelected,
}: CartItemListProps) {
  const visibleSelectedCount = selectedItemIds.filter((id) => items.some((item) => item.id === id)).length;

  if (items.length === 0) {
    return <p className="cart-page-empty">장바구니에 담긴 상품이 없습니다.</p>;
  }

  return (
    <div className="cart-list-block">
      <div className="cart-list-toolbar" aria-label="장바구니 선택 관리">
        <span className="cart-list-selection-count">전체 선택 ({visibleSelectedCount}/{items.length})</span>
        <div className="cart-list-toolbar-actions">
          <button type="button" onClick={onSelectVisible}>
            <img src={checkIcon} alt="" aria-hidden="true" />
            현재 페이지 전체 선택
          </button>
          <button type="button" onClick={onClearVisibleSelected} disabled={visibleSelectedCount === 0}>
            <img src={uncheckIcon} alt="" aria-hidden="true" />
            현재 페이지 전체 선택 해제
          </button>
          <button type="button" onClick={onDeleteSelected} disabled={visibleSelectedCount === 0}>
            <img src={trashIcon} alt="" aria-hidden="true" />
            선택 삭제
          </button>
        </div>
      </div>
      <ul className="cart-page-list">
        {items.map((item) => {
          const isSelected = selectedItemIds.includes(item.id);

          return (
              <li className={isSelected ? "is-selected" : undefined} key={item.id}>
                <div className="cart-page-select-cell">
                  <Checkbox
                      className="cart-page-select"
                      checked={isSelected}
                      aria-label={`${item.name} 장바구니 선택`}
                      onChange={() => onToggleSelected(item.id)}
                  />
                </div>
                <div className="cart-page-item-card">
                  <Link className="cart-page-item-main" to={`/products/${item.productId}`}>
                    <div className="cart-page-thumb" aria-hidden="true">
                      <span>{item.name.slice(0, 1)}</span>
                      {item.imageUrl ? <img src={item.imageUrl} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : null}
                    </div>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.option}</span>
                    </div>
                  </Link>
                  <div className="cart-page-purchase-column">
                    <div className="cart-page-quantity" aria-label={`${item.name} 수량`}>
                      <button type="button" aria-label="수량 감소" disabled={item.option !== "PRODUCT" || item.quantity <= 1}
                              onClick={() => onQuantityChange(item.id, item.quantity - 1)}>
                        <img src={minusIcon} alt="" aria-hidden="true"/>
                      </button>
                      <input
                          aria-label="수량"
                          type="number"
                          min={1}
                          readOnly={item.option !== "PRODUCT"}
                          value={item.quantity}
                          onChange={(event) => onQuantityChange(item.id, Number(event.target.value) || 1)}
                      />
                      <button type="button" aria-label="수량 증가" disabled={item.option !== "PRODUCT"}
                              onClick={() => onQuantityChange(item.id, item.quantity + 1)}>
                        <img src={plusIcon} alt="" aria-hidden="true"/>
                      </button>
                    </div>
                    <b>{formatCartPrice(item.price * item.quantity)}</b>
                  </div>
                </div>
              </li>
          );
        })}
      </ul>
      <div className="cart-shipping-progress">
        <div><strong>무료배송 혜택</strong><span>무료배송 상품을 추가로 담으면 더욱 알뜰하게 쇼핑할 수 있어요.</span></div>
        <b>{formatCartPrice(items.reduce((total, item) => total + item.price * item.quantity, 0))}</b>
      </div>
    </div>
  );
}
