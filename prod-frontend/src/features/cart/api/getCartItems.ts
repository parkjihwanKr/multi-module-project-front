import type { CartItem } from "../types";

const cartProductSeeds = [
  ["daily-hoodie", "데일리 후드", "XL / 크림", 1, 32900],
  ["mood-lamp", "무드 램프", "웜 라이트", 2, 28900],
  ["mini-speaker", "미니 스피커", "블랙", 1, 45900],
  ["fresh-box", "프레시 박스", "정기배송", 1, 19900],
  ["desk-mat", "데스크 매트", "라지", 2, 17900],
  ["meme-mug", "밈 머그컵", "오렌지", 1, 12900],
  ["sticker-pack", "스티커 팩", "12종 세트", 3, 6900],
  ["canvas-bag", "캔버스 백", "아이보리", 1, 24900],
  ["phone-case", "폰 케이스", "iPhone", 1, 18900],
  ["sleep-mask", "수면 안대", "네이비", 2, 9900],
  ["key-ring", "키링", "실버", 1, 7900],
  ["tumbler", "텀블러", "500ml", 1, 21900],
  ["notebook", "노트북", "A5", 4, 5900],
  ["wireless-pad", "무선 충전 패드", "화이트", 1, 34900],
  ["room-spray", "룸 스프레이", "시트러스", 1, 15900],
  ["cap", "볼캡", "브라운", 1, 23900],
  ["poster", "포스터", "A2", 2, 10900],
  ["mini-pouch", "미니 파우치", "민트", 1, 13900],
  ["desk-clock", "데스크 시계", "골드", 1, 29900],
  ["blanket", "블랭킷", "체크", 1, 39900],
  ["badge-set", "배지 세트", "5종", 2, 8900],
  ["cable-holder", "케이블 홀더", "3개입", 1, 6900],
] as const;

export const mockCartItems: CartItem[] = cartProductSeeds.map(
  ([productId, name, option, quantity, price], index) => ({
    id: `cart-${index + 1}`,
    productId,
    name,
    option,
    quantity,
    price,
    updatedAt: new Date(Date.UTC(2026, 4, 28, 9, 0, 0) - index * 1000 * 60 * 17).toISOString(),
  }),
);

export async function getCartItems(): Promise<CartItem[]> {
  return Promise.resolve([...mockCartItems]);
}

// 실제 연결은 아래를 사용할 것
// import { requestCartJson, toCartItem } from "./cartApiClient";
// import type { CartApiItem, CartItem, CartPageResult } from "../types";
//
// export async function getCartItems(size = 20, cursor?: string): Promise<CartItem[]> {
//   const response = await requestCartJson<CartPageResult<CartApiItem>>("/v1/carts/summary", {
//     searchParams: { cursor, size },
//   });
//
//   return response.items.map(toCartItem);
// }
