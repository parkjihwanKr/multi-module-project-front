// src/features/devPanel/api/users/req.ts
export type PatchMyInfoReq = {
  nickname: string;
  name: string;
  address: string;
  phoneNumber: string;
  ver: number;
};

export type PatchMyRoleReq = {
  role: string;
  message?: string;
  fileMetas: { key: string; contentType: string; size: number }[];
};

// 편의 래퍼(service용): 파일로부터 역할변경
export type RequestPatchMyRoleWithFilesReq = {
  role: string;
  message?: string;
  files: File[];
};
