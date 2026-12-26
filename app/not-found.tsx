import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <h1 className="text-6xl font-bold text-blue-600">
        404
      </h1>

      <h2 className="mt-6 text-2xl font-bold text-gray-900">
        ページが見つかりません
      </h2>

      <p className="mt-2 text-gray-600">
        URLが間違っているか、ページが移動した可能性があります。
      </p>

      <Link
        href="/documents"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
      >
        帳票一覧へ
      </Link>
    </main>
  );
}