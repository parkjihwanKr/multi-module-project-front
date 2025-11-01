// src/features/devPanel/api/users/valid.ts
import { z } from "zod";

export const PatchMyInfoReqSchema = z.object({
  nickname: z.string().min(1),
  name: z.string().min(1),
  address: z.string().min(1),
  phoneNumber: z.string().min(1),
  ver: z.number().int().nonnegative(),
});

export const PatchMyRoleReqSchema = z.object({
  role: z.string().min(1),
  message: z.string().optional(),
  fileMetas: z.array(z.object({
    key: z.string().min(1),
    contentType: z.string().min(1),
    size: z.number().int().nonnegative(),
  })).min(1),
});
