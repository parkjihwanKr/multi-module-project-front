type FileUploadBoxProps = {
  accept: string;
  emptyText: string;
  files: string;
  label: string;
  multiple?: boolean;
  onFilesChange: (value: string) => void;
  onSelectedFilesChange?: (files: File[]) => void;
  selectedText?: (count: number) => string;
};

export default function FileUploadBox({
  accept,
  emptyText,
  files,
  label,
  multiple = true,
  onFilesChange,
  onSelectedFilesChange,
  selectedText = (count) => `${count}개 선택됨`,
}: FileUploadBoxProps) {
  const fileList = splitCsv(files);

  return (
    <label className="product-form-upload-box">
      <span>{label}</span>
      <strong>{fileList.length ? selectedText(fileList.length) : "파일 업로드"}</strong>
      <small>{fileList.length ? fileList.join(", ") : emptyText}</small>
      <input
        multiple={multiple}
        accept={accept}
        type="file"
        onChange={(event) => {
          const selectedFiles = Array.from(event.currentTarget.files ?? []);
          onFilesChange(getFileNames(event.currentTarget.files));
          onSelectedFilesChange?.(selectedFiles);
        }}
      />
    </label>
  );
}

export function splitCsv(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getFileNames(files: FileList | null) {
  return Array.from(files ?? [])
    .map((file) => file.name)
    .join(", ");
}
