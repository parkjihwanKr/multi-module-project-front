export default function EditWarning({ isOwner, loading, saveError }: any) {
  return (
      <>
          {!isOwner && !loading && (
      <div className="text-red-600 text-sm p-3 bg-red-50 border border-red-200 rounded">
          이 상품을 수정할 권한이 없습니다.
  </div>
)}

  {saveError && (
      <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded p-2">
          {saveError}
          </div>
  )}
  </>
);
}
