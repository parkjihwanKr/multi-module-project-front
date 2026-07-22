import { type ChangeEvent, type FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  type PresignUploadItem,
  presignUploads,
  registerUploadedFiles,
  uploadPresignedFile,
} from "../../files/api/presignUploads";
import { patchRole } from "../api/patchRole";
import type { PatchRoleRequest } from "../types";

const TARGET_ROLE: PatchRoleRequest["role"] = "SELLER";

export default function SellerApplyPage() {
  const { authorize, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(event.currentTarget.files ?? []));
    setMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedReason = reason.trim();
    setMessage("");

    if (!trimmedReason) {
      setMessage("판매자 신청 사유를 입력해 주세요.");
      return;
    }

    if (files.length === 0) {
      setMessage("사업자/판매 증빙 파일을 1개 이상 첨부해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      setMessage("증빙 파일 업로드 URL을 발급받고 있습니다.");
      await authorize(async (accessToken) => {
        const presignedItems = await presignRoleDocs(accessToken, files);

        if (presignedItems.length !== files.length) {
          throw new Error("Presign upload failed: file count mismatch");
        }

        setMessage("증빙 파일을 S3에 업로드하고 있습니다.");
        await uploadRoleDocs(files, presignedItems);

        setMessage("업로드된 증빙 파일을 등록하고 있습니다.");
        await registerRoleDocs(accessToken, files, presignedItems);

        setMessage("판매자 권한 변경을 요청하고 있습니다.");
        return patchRole(accessToken, {
          role: TARGET_ROLE,
          message: trimmedReason,
          fileMetas: presignedItems.map((item, index) => ({
            key: item.key,
            contentType: files[index].type || "application/octet-stream",
            size: files[index].size,
          })),
        });
      });
      try {
        setIsCompleteModalOpen(true);
      } catch {
        // 역할 claim 동기화가 지연될 수 있으므로 신청 성공 자체는 유지합니다.
      }
      setMessage("판매자 신청을 접수했습니다. 검토가 완료되면 권한이 반영됩니다.");
      return;
    } catch {
      setMessage("판매자 신청에 실패했습니다. 입력값과 첨부 파일을 확인한 뒤 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="profile-edit-page seller-apply-page" aria-labelledby="seller-apply-title">
        <header>
          <div>
            <span>SELLER ACCOUNT</span>
            <h1 id="seller-apply-title">판매자 신청</h1>
            <p>상품을 등록하고 판매할 수 있도록 판매자 권한을 신청합니다.</p>
          </div>
          <Link to="/mypage/profile/edit">프로필 수정으로 돌아가기</Link>
        </header>

        <form onSubmit={(event) => void handleSubmit(event)}>
          <label className="seller-apply-message">
            신청 사유
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setMessage("");
              }}
              placeholder="판매하려는 상품 유형, 운영 계획, 확인이 필요한 내용을 입력해 주세요."
              disabled={isSubmitting}
              rows={7}
            />
          </label>

          <label className="seller-apply-files">
            판매 증빙 파일
            <span className="seller-apply-upload-box">
              <strong>{files.length ? `${files.length}개 파일 선택됨` : "파일 업로드"}</strong>
              <small>
                {files.length ? files.map((file) => file.name).join(", ") : "사업자등록증, 판매 인증 자료 등을 첨부해 주세요."}
              </small>
              <input
                multiple
                accept="image/*,.pdf"
                type="file"
                onChange={handleFileChange}
                disabled={isSubmitting}
              />
            </span>
          </label>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "신청 중" : "판매자 신청"}
          </button>
          {message ? <p role="status">{message}</p> : null}
        </form>
        {isCompleteModalOpen ? (
          <HeaderModal labelledBy="seller-apply-modal-title" onClose={() => void logout()}>
            <h2 id="seller-apply-modal-title">판매자 등록 신청</h2>
            <p>판매자 등록 신청이 완료되었습니다. 다시 로그인해주세요.</p>
            <button type="button" onClick={() => void logout()}>확인</button>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}

function presignRoleDocs(accessToken: string, files: File[]): Promise<PresignUploadItem[]> {
  return presignUploads(accessToken, {
    files: files.map((file) => ({
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      type: "role-doc",
    })),
  });
}

function uploadRoleDocs(files: File[], presignedItems: PresignUploadItem[]): Promise<void[]> {
  return Promise.all(files.map((file, index) => uploadPresignedFile(file, presignedItems[index])));
}

function registerRoleDocs(
  accessToken: string,
  files: File[],
  presignedItems: PresignUploadItem[],
) {
  return registerUploadedFiles(accessToken, {
    files: presignedItems.map((item, index) => ({
      pubId: extractPubIdFromRoleDocKey(item.key),
      key: item.key,
      originalFilename: files[index].name,
      mimeType: files[index].type || "application/octet-stream",
      size: files[index].size,
      type: "role-doc",
    })),
  });
}

function extractPubIdFromRoleDocKey(key: string): string {
  const match = key.match(/^private\/roles\/users\/([^/]+)\/credentials\//);
  if (!match?.[1]) {
    throw new Error("Register uploaded files failed: invalid role doc key");
  }
  return match[1];
}
