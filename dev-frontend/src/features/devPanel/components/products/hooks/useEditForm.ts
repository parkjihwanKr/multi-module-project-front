import { useState } from "react";
import { EditFormState } from "../types/productEdit";
import { statusToLabel } from "../constants/status";

export function useEditForm(data: any) {
  const [form, setForm] = useState<EditFormState | null>(null);

  const initializeForm = () => {
    if (!data) return;
    setForm({
      name: data.name ?? "",
      description: data.description ?? "",
      price: data.price ?? 0,
      quantity: data.quantity ?? 0,
    });
  };

  const handleChange =
      (field: keyof EditFormState) =>
          (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (!form) return;
            const value =
                field === "price" || field === "quantity"
                    ? Number(e.target.value || 0)
                    : e.target.value;

            setForm({ ...form, [field]: value });
          };

  const isOwner = !!data?.isOwner;
  const statusText = statusToLabel(data?.status);
  const canSeeCertificates = isOwner || !!data?.certVisibility;

  return {
    form,
    setForm,
    initializeForm,
    handleChange,
    isOwner,
    statusText,
    canSeeCertificates,
  };
}
