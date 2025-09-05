export default function Forbidden403() {
  return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="max-w-xl w-full rounded-2xl border p-8">
          <h1 className="text-5xl font-bold mb-2">403</h1>
          <p className="mb-1">접근 권한이 없습니다.</p>
          <p className="text-sm opacity-80">
            로그인이 필요하거나 권한이 부족할 수 있어요.
          </p>
          <a
              href="/"
              className="inline-block mt-4 rounded-xl border px-4 py-2"
          >
            홈으로 이동
          </a>
        </div>
      </div>
  );
}
