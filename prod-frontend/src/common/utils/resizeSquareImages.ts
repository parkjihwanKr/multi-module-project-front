import { roundImageSizeToTen } from "../constants/productImageSizes";

export async function resizeSquareImages(files: File[], dimensions: number[]): Promise<File[]> {
  if (files.length !== dimensions.length) throw new Error("이미지별 크기를 지정해야 합니다.");
  return Promise.all(files.map((file, index) => resizeSquareImage(file, dimensions[index])));
}

async function resizeSquareImage(file: File, requestedSize: number): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("이미지 파일만 규격화할 수 있습니다.");
  const size = roundImageSizeToTen(requestedSize);
  const source = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("이미지 변환을 위한 캔버스를 사용할 수 없습니다.");
    const mimeType = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
    if (mimeType === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size, size);
    }
    // 상품 일부가 잘리지 않도록 비율을 유지하고 남는 공간은 여백으로 둔다.
    const scale = Math.min(size / source.width, size / source.height);
    const width = source.width * scale;
    const height = source.height * scale;
    context.drawImage(source, (size - width) / 2, (size - height) / 2, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
      (value) => value ? resolve(value) : reject(new Error("이미지 변환에 실패했습니다.")), mimeType, 0.92,
    ));
    const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    const name = `${file.name.replace(/\.[^.]+$/, "")}.${extension}`;
    return new File([blob], name, { type: mimeType, lastModified: file.lastModified });
  } finally {
    source.close();
  }
}
