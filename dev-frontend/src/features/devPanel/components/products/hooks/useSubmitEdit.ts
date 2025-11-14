import { apiUpdateProduct } from "../../../api/products/products";
import {
  apiPostPresignBatch,
  putToS3,
  deleteToS3,
} from "../../../api/files/uploads";

export function useSubmitEdit({
                                form,
                                finalId,
                                isOwner,
                                data,
                                newImageFile,
                                navigate,
                              }: any) {
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalId || !form || !isOwner) return;

    setSaving(true);
    setSaveError(null);

    try {
      let newKey: string | null = null;

      if (newImageFile) {
        const presignReq = [
          {
            filename: newImageFile.name,
            size: newImageFile.size,
            mimeType: newImageFile.type,
            type: "product-image" as const,
            productName: form.name,
          },
        ];

        const presignResp = await apiPostPresignBatch(presignReq);
        if (!presignResp.ok || presignResp.data?.presigned.length === 0)
          throw new Error("presign 생성 실패");

        const { url, key, headers } = presignResp.data?.presigned[0];

        await putToS3(url, newImageFile, headers);
        newKey = key;

        if (data?.imageKeyList?.length) {
          for (const oldKey of data.imageKeyList) {
            await deleteToS3(oldKey);
          }
        }
      }

      const payload = {
        name: form.name.trim(),
        description: form.description?.trim() || null,
        price: Number(form.price) || 0,
        quantity: Number(form.quantity) || 0,

        coverImageKey: newKey ?? data?.coverImageKey ?? null,
        imageKeyList: newKey ? [newKey] : data?.imageKeyList ?? [],
        certificateKeyList: data?.certificateKeyList ?? [],
      };

      const resp = await apiUpdateProduct(finalId, payload);
      if (!resp.ok) throw new Error("상품 업데이트 실패");

      navigate(`/products/${finalId}`);
    } catch (err: any) {
      setSaveError(err?.message || "상품 수정 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return { handleSubmit, saving, saveError };
}
