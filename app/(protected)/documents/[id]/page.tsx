"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, notFound } from "next/navigation";
import AuthGuard from "@/src/auth/component/AuthGuard";
import { supabase } from "@/src/utils/supabase";

// 帳票の表示項目
const fields = [
  ["incident_date", "発生日"],
  ["location", "発生場所"],
  ["incident", "発生内容"],
  ["cause", "原因"],
  ["countermeasure", "対策"],
] as const;

// 帳票の型定義
type Report = {
  title: string;
  created_at: string;
  content: Partial<Record<(typeof fields)[number][0], string>> & {
    reporter?: string;
  };
};

// 印刷設定
const handlePrint = (): void => {
  window.print();
};

// 認証確認
export default function DocumentDetailPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<p role="status">読み込み中…</p>}>
        <DetailRoute />
      </Suspense>
    </AuthGuard>
  );
}

// URLから帳票IDを取得
function DetailRoute() {
  const { id } = useParams<{ id: string }>();

  return <DocumentDetail key={id} id={id} />;
}

// 帳票詳細
function DocumentDetail({ id }: { id: string }) {
  const router = useRouter();

  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    // 帳票データを取得
    async function load() {
      try {
        const { data, error } = await supabase
          .from("documents")
          .select("title, content, created_at")
          .eq("id", id)
          .maybeSingle();

        if (!active) return;

        // 通信・DBエラー
        if (error) throw error;

        // 帳票が存在しない場合
        if (!data) {
          setIsNotFound(true);
          return;
        }

        // 帳票データを保存
        setReport(data);

      } catch {
        if (active) {
          setMessage(
            "帳票を取得できません。再読み込みしてください。"
          );
        }
      }
    }

    void load();

    return () => {
      active = false;
    };

  }, [id]);

  // 404ページを表示
  if (isNotFound) {
    notFound();
  }

  // エラー表示
  if (message) {
    return <p role="alert">{message}</p>;
  }

  // 読み込み中
  if (!report) {
    return (
              <div
  role="status"
  className="flex min-h-screen flex-col items-center justify-center gap-6"
>
  {/* マイクアニメーション */}
  <div className="relative flex h-20 w-20 items-center justify-center">

    {/* 背景の波紋 */}
    <div className="absolute h-16 w-16 animate-ping rounded-full bg-blue-200" />

    {/* マイク本体 */}
    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-blue-600">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white"
      >
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
      </svg>
    </div>
  </div>

  {/* ローディング文字 */}
  <div className="flex items-center gap-1 text-gray-600">
    <span>読み込み中</span>

    <div className="flex gap-1">
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600 [animation-delay:-0.3s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600 [animation-delay:-0.15s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600" />
    </div>
  </div>
</div>)
  }

  // 帳票削除処理
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "この帳票を削除しますか？\n削除した帳票は元に戻せません。"
    );

    if (!confirmed) return;

    const { data, error } = await supabase
      .from("documents")
      .delete()
      .eq("id", id)
      .select("id");

    if (error || !data?.length) {
      alert("帳票の削除に失敗しました");
      return;
    }

    router.replace("/documents");
  };

  // 帳票表示
  return (
    <div className="mx-auto max-w-4xl print:max-w-none">

      {/* 操作ボタン */}
      <div className="mb-5 flex items-center gap-3 print:hidden">

        <button
          onClick={handlePrint}
          className="rounded-md bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          PDFで保存・印刷
        </button>

        <Link
          href={`/documents/${id}/edit`}
          className="rounded-md border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 shadow-sm hover:bg-gray-100"
        >
          編集
        </Link>

        <button
          onClick={handleDelete}
          className="ml-auto px-4 py-2 font-semibold text-blue-700 hover:text-red-600"
        >
          削除
        </button>

      </div>

      {/* 帳票本体 */}
      <article className="mb-4 border border-gray-400 bg-white p-4 text-gray-900 shadow-sm sm:p-8 print:m-0 print:border-none print:p-2 print:shadow-none">

        {/* 帳票タイトル・押印欄 */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">

          <h1 className="text-2xl font-bold sm:text-3xl">
            ヒヤリハット報告書
          </h1>

          {/* 押印欄 */}
          <table className="w-56 table-fixed border-collapse text-center text-sm">

            <thead>
              <tr>
                <th className="border border-gray-500 py-1 font-normal">
                  所長
                </th>

                <th className="border border-gray-500 py-1 font-normal">
                  安全担当
                </th>

                <th className="border border-gray-500 py-1 font-normal">
                  報告者
                </th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td className="h-14 border border-gray-500"></td>
                <td className="h-14 border border-gray-500"></td>
                <td className="h-14 border border-gray-500"></td>
              </tr>
            </tbody>

          </table>

        </div>

        {/* 帳票内容 */}
        <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base print:text-sm print:[&_td]:p-2 print:[&_th]:p-2">

          {/* 各列の幅 */}
          <colgroup>
            <col className="w-[15%]" />
            <col className="w-[35%]" />
            <col className="w-[15%]" />
            <col className="w-[35%]" />
          </colgroup>

          <tbody>

            {/* タイトル */}
            <tr>
              <th className="border border-gray-500 bg-gray-100 p-3 font-bold">
                タイトル
              </th>

              <td
                colSpan={3}
                className="break-words border border-gray-500 p-3 font-bold"
              >
                {report.title}
              </td>
            </tr>

            {/* 報告者・作成日 */}
            <tr>
              <th className="border border-gray-500 bg-gray-100 p-3 font-bold">
                報告者
              </th>

              <td className="break-words border border-gray-500 p-3">
                {report.content.reporter || ""}
              </td>

              <th className="border border-gray-500 bg-gray-100 p-3 font-bold">
                作成日
              </th>

              <td className="border border-gray-500 p-3">
                {new Date(report.created_at).toLocaleDateString("ja-JP", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  weekday: "short",
                  timeZone: "Asia/Tokyo",
                })}
              </td>
            </tr>

            {/* 発生日・発生場所・発生内容・原因・対策 */}
            {fields.map(([key, label]) => (
              <tr key={key} className="break-inside-avoid">

                <th className="border border-gray-500 bg-gray-100 p-3 align-middle font-bold">
                  {label}
                </th>

                <td
                  colSpan={3}
                  className={`break-words whitespace-pre-wrap border border-gray-500 p-3 ${
                    key === "incident"
                      ? "h-36 align-top"
                      : key === "cause" || key === "countermeasure"
                      ? "h-24 align-top"
                      : "align-middle"
                  }`}
                >
                  {report.content[key] || "未入力"}
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </article>

      {/* 帳票一覧に戻る */}
      <div className="flex justify-end print:hidden">
        <Link
          href="/documents"
          className="min-h-11 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          帳票一覧に戻る
        </Link>
      </div>

    </div>
  );
}