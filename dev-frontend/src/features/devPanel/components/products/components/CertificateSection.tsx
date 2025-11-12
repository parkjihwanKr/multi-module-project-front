// src/features/product/components/products/components/CertificateSection.tsx
import React from "react";

type Props = {
  visible: boolean;        // 전체 섹션 노출 여부(canSeeCertificates)
  isOwner?: boolean;       // 비소유자 안내 문구 분기용
  certVisibility?: boolean; // 서버 표기 상태(옵션)
  urls: string[];
};

export default function CertificateSection({
  visible,
  isOwner,
  certVisibility,
  urls,
}: Props) {
  if (!visible || urls.length === 0) return null;

  return (
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">증명서</h2>
          {!isOwner && certVisibility === false && (
              <span className="text-xs text-gray-500">현재 비공개</span>
          )}
        </div>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          {urls.map((u, i) => (
              <li key={i}>
                <a
                    className="underline hover:opacity-80"
                    href={u}
                    target="_blank"
                    rel="noreferrer"
                >
                  증명서 {i + 1}
                </a>
              </li>
          ))}
        </ul>
      </div>
  );
}
