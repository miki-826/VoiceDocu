"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/src/auth/component/AuthGuard";
import { supabase } from "@/src/utils/supabase";
import Link from "next/link";
import Loading from '@/src/components/ui/Load';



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

export default function DocumentListPage() {
  return (
    <AuthGuard>
      <DocumentList />
    </AuthGuard>
  );
}

function DocumentList() {
  // 帳票一覧
  const [reports, setReports] =
    useState<Report[] | null>(null);

  // エラー状態
  const [failed, setFailed] = useState(false);
  
  useEffect(() => {
    let active = true;

    // 帳票一覧の取得
    async function load() {
      try {
        const { data, error } = await supabase
          .from("documents")
          .select("id, title, content,created_at,document_type")
          .order("created_at", {
            ascending: false,
          });

        if (error) throw error;

        if (active) {
          setReports(data);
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
  }, []);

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

  // 帳票一覧表示
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">
        帳票一覧
      </h1>

      <ul className="divide-y divide-gray-200">
        {reports.map(({ id, title, content ,created_at,document_type}) => (
          <li key={id}>
            <Link 
              href={`/documents/${id}`}
              className="rounded-md shadow  block rounded-md px-3 py-4 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              <h2 className="break-words font-semibold text-blue-700">
                {title}
              </h2>

              <p className="break-words text-sm text-gray-600">
                {" 書類："}
                  {document_type === "near_miss"
                  ? "ヒヤリハット報告"
                  : "その他"}
              </p>
              <p className="break-words text-sm text-gray-600">
                {" 日付："}
                {created_at
                  ? new Date(created_at).toLocaleDateString("ja-JP", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      timeZone: "Asia/Tokyo",
                    })
                  : "作成日不明"}
                {" 場所："}
                {content.location || "場所未入力"}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}