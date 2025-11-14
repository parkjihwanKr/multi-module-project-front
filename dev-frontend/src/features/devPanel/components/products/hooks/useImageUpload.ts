import { useRef, useState } from "react";

export function useImageUpload() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const onSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setNewImageFile(f);
    setConfirmOpen(true);
  };

  const applyPreview = () => {
    if (newImageFile) {
      setPreviewUrl(URL.createObjectURL(newImageFile));
    }
    setConfirmOpen(false);
  };

  const closeConfirm = () => {
    setConfirmOpen(false);
    setNewImageFile(null);
  };

  return {
    fileInputRef,
    newImageFile,
    confirmOpen,
    previewUrl,
    onSelectImage,
    applyPreview,
    closeConfirm,
  };
}
