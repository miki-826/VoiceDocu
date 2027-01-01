"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/src/auth/component/AuthGuard";
import { supabase } from "@/src/utils/supabase";
import Link from "next/link";
import Loading from "@/src/components/ui/Load";

// 帳票一覧の型定義
type Report = {
  id: string;
  title: string;
  content: {
    incident_date?: string;
    location?: string;
  };
  created_at?: string;
  document_type: string;
};

// 1ページあたりの表示件数
const PAGE_LIMIT = 5;

export default function DocumentListPage() {
  return (
    <AuthGuard>
      <DocumentList />
    </AuthGuard>
  );
}

function DocumentList() {
  // 帳票一覧
  const [reports, setReports] = useState<Report[] | null>(null);

  // エラー状態
  const [failed, setFailed] = useState(false);

  // 現在のページ
  const [currentPage, setCurrentPage] = useState(1);

  // 全ページ数
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setFailed(false);
      setReports(null);

      // 取得範囲
      const from = (currentPage - 1) * PAGE_LIMIT;
      const to = from + PAGE_LIMIT - 1;

      try {
        const { data, count, error } = await supabase
          .from("documents")
          .select(
            "id, title, content, created_at, document_type",
            { count: "exact" }
          )
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(from, to);

        if (error) throw error;

        if (active) {
          const pages = Math.ceil((count ?? 0) / PAGE_LIMIT);

          setTotalPages(pages);

          // 削除などで現在のページが範囲外になった場合
          if (pages > 0 && currentPage > pages) {
            setCurrentPage(pages);
            return;
          }

          setReports(data ?? []);
        }
      } catch {
        if (active) {
          setFailed(true);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [currentPage]);

  // データ取得失敗
  if (failed) {
    return (
      <p role="alert">
        一覧を取得できません。再読み込みしてください。
      </p>
    );
  }

  // 読み込み中
  if (reports === null) {
    return <Loading />;
  }

  // 帳票が存在しない場合
  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-xl font-bold text-gray-800">
          まだ帳票がありません
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          音声入力で最初の帳票を作成しましょう。
        </p>

        <Link
          href="/documents/new"
          className="mt-6 rounded-md bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          ＋ 帳票を作成
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">
        帳票一覧
      </h1>

      {/* 帳票一覧 */}
      <ul className="divide-y divide-gray-200">
        {reports.map(
          ({ id, title, content, created_at, document_type }) => (
            <li key={id}>
              <Link
                href={`/documents/${id}`}
                className="my-2 block rounded-md px-3 py-4 shadow hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                <h2 className="break-words font-semibold text-blue-700">
                  {title}
                </h2>

                <p className="break-words text-sm text-gray-600">
                  書類
                  {"："}
                  {document_type === "near_miss"
                    ? "ヒヤリハット報告"
                    : "その他"}
                </p>

                <p className="break-words text-sm text-gray-600">
                  日付
                  {"："}
                  {created_at
                    ? new Date(created_at).toLocaleDateString("ja-JP", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        timeZone: "Asia/Tokyo",
                      })
                    : "作成日不明"}

                  {"　場所："}
                  {content?.location || "場所未入力"}
                </p>
              </Link>
            </li>
          )
        )}
      </ul>

      {/* ページング */}
      {totalPages > 1 && (
        <nav
          aria-label="帳票一覧のページ切り替え"
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          {/* 前へ */}
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => page - 1)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← 前へ
          </button>

          {/* ページ番号 */}
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNumber = index + 1;

            return (
              <button
                key={pageNumber}
                type="button"
                aria-current={
                  currentPage === pageNumber ? "page" : undefined
                }
                onClick={() => setCurrentPage(pageNumber)}
                className={`min-w-10 rounded-md px-3 py-2 text-sm font-medium ${
                  currentPage === pageNumber
                    ? "bg-blue-600 text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}

          {/* 次へ */}
          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            次へ →
          </button>
        </nav>
      )}

      {/* ページ情報 */}
      {totalPages > 0 && (
        <p className="mt-3 text-center text-sm text-gray-500">
          {currentPage} / {totalPages} ページ
        </p>
      )}
    </div>
  );
}