// src/features/devPanel/api/types/products/common.ts
export type FileMetaInput = {
  key: string;
  contentType: string;
  size: number;
};

// 서버 원본 메타(선택): 필요시 UI에서 링크/추가정보로 활용
export type ProductFileRef = {
  filePk: string;
  fileSk: string;
  type: "product-images" | "product-certificates" | string;
};

export type ProductDetailsData = {
  // 필수/핵심
  id: string;
  name: string;

  // 필수/기본 속성
  description: string | null;
  price: number | null;
  quantity: number | null;
  status: string | null;

  // 표시용 URL들 (프론트가 바로 <img src> 등에 사용)
  coverImageUrl?: string | null;
  imageUrls?: string[];          // toPublicUrl/normalize로 변환된 결과
  certificateUrls?: string[];    // ↑ 동일

  // 원본 키/리스트 (필요시 재가공)
  coverImageKey?: string | null;
  imageKeyList?: string[];         // "public/..." 또는 절대 url
  certificateKeyList?: string[];   // "private/..." 등

  // 서버가 주는 원본 참조(옵션) — 최근 핸들러 응답과 맞춤
  // 해당 부분은 imageKeyList, certificateKeyList를 통해 접근하는게 좋음.
  imageList?: ProductFileRef[];      // resp.item.imageList
  certificates?: ProductFileRef[];   // resp.item.certificates

  // 소유/공개 관련
  userSub?: string;          // resp.item.userSub (있다면)
  ownerNickname?: string;    // resp.ownerNickname
  certVisibility?: boolean;  // resp.item.certVisibility (있다면)
  isOwner?: boolean;         // resp.isOwner (서버 편의 플래그가 있을 수 있음)

  // 타임스탬프
  createdAt?: number;
  updatedAt?: number;
};
