export default function EditTitle({ data, loading }: any) {
  return (
      <div className="mx-auto max-w-[1920px] px-10">
      <div className="mb-4">
      <h1 className="text-3xl font-bold text-center">
      {data?.name
          ? `상품 편집 - ${data.name}`
          : loading
              ? "로딩 중..."
              : "상품 편집"}
  </h1>
  <div className="mt-1 text-center text-xs text-gray-400">
  {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : ""}
  </div>
  </div>
  </div>
);
}
