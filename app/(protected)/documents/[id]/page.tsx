"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AuthGuard from "@/src/auth/component/AuthGuard";
import { supabase } from "@/src/utils/supabase";
import { notFound } from "next/navigation";
import { useRouter } from "next/navigation";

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
  content: Partial<Record<(typeof fields)[number][0], string>>;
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
  const [report, setReport] =
    useState<Report | null>(null);

  const [message, setMessage] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
useEffect(() => {
  let active = true;

  // 帳票データを取得
  async function load() {
    try {
      const { data, error } = await supabase
        .from("documents")
        .select("title, content")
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
    return <p role="status">読み込み中…</p>;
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
    <div className="mx-auto max-w-3xl">
        <div className="flex gap-3 mb-4">
            <button className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
              PDFで保存・印刷
            </button>
            <Link href={`/documents/${id}/edit`} className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
              編集
            </Link>
            <button onClick={handleDelete} className="ml-auto bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
              削除する
            </button>
        </div>
    <article className="mx-auto max-w-3xl break-words mb-4">

      {/* タイトル */}
      <h1 className="mb-4 text-2xl font-bold">
        {report.title}
      </h1>

      {/* 帳票内容 */}
      <dl className="divide-y divide-gray-200 border-y border-gray-200">

        {fields.map(([key, label]) => (
          <div
            key={key}
            className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]"
          >
            <dt className="font-semibold text-gray-600">
              {label}
            </dt>

            <dd className="min-w-0 whitespace-pre-wrap">
              {report.content[key] || "未入力"}
            </dd>
          </div>
        ))}

      </dl>

    </article>

            <div className="flex justify-end">
    <Link
        href="/documents"
        className="flex justify-end min-h-11 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60">
        帳票一覧に戻る
      </Link>
      </div>
    </div>



  );
}