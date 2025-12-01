// src/features/devPanel/api/orders.ts
import {ENDPOINTS, METHOD} from "../env";
import {callJSON} from "../core/callJson";
import {authHeaders} from "../core/authMemory";

/**
 *     @NotBlank(message = "orderId는 필수 입력란입니다.")
 *     private String orderId;
 *
 *     @NotBlank(message = "productId는 필수 입력란입니다.")
 *     private String productId;
 *
 *     @NotBlank(message = "paymentKey는 필수 입력란입니다.")
 *     private String paymentKey;
 *
 *     @NotNull(message = "amount는 필수 입력란입니다.")
 *     @Positive(message = "amount는 양수만 가능합니다.")
 *     private Long amount;
 *
 *     @NotNull(message = "quantity는 필수 입력란입니다.")
 *     @Positive(message = "quantity는 양수만 가능합니다.")
 *     private Long quantity;
 *
 *     @Size(max = 32, message = "paymentMethod는 최대 32자까지 가능합니다.")
 *     private String paymentMethod;
 *
 *     @Size(max = 32, message = "paymentProvider는 최대 32자까지 가능합니다.")
 *     private String paymentProvider;
 *
 *     @Size(max = 255, message = "memo는 최대 255자까지 가능합니다.")
 *     private String memo;*/
export type OrderCreateInput = {
  orderId: string;
  productId: string;
  paymentKey: string;
  amount: number;
  quantity: number;
  paymentMethod: string;
  paymentProvider: string;
  memo: string | null;
};

export async function apiPrepareOrder(productId) {
  return callJSON(`${ENDPOINTS.prepareOrders(productId)}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
  });
}

export async function apiCreateOrder(input: OrderCreateInput) {
  return callJSON(`${ENDPOINTS.orders}`, {
    method: METHOD.post,
    credentials: "omit",
    headers: { ...authHeaders() },
    body: input,
  });
}
