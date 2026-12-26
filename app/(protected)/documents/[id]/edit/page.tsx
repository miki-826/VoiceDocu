"use client";

import { Suspense, useEffect, useState } from "react";
import {
  notFound,
  useParams,
  useRouter,
} from "next/navigation";

import AuthGuard from "@/src/auth/component/AuthGuard";
import { supabase } from "@/src/utils/supabase";

// 帳票の編集項目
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
  content: Record<string, string>;
  updated_at: string;
};

// 認証確認
export default function EditDocumentPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<p role="status">読み込み中…</p>}>
        <EditRoute />
      </Suspense>
    </AuthGuard>
  );
}

// URLから帳票IDを取得
function EditRoute() {
  const { id } = useParams<{ id: string }>();

  return <EditForm key={id} id={id} />;
}

// 編集フォーム
function EditForm({ id }: { id: string }) {
  const router = useRouter();

  // 帳票データ
  const [report, setReport] =
    useState<Report | null>(null);

  // 帳票が存在しない場合
  const [missing, setMissing] = useState(false);

  // 保存状態
  const [saving, setSaving] = useState(false);

  // エラーメッセージ
  const [message, setMessage] = useState("");

  // 既存の帳票データを取得
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("documents")
          .select("title, content, updated_at")
          .eq("id", id)
          .maybeSingle();

        if (!active) return;

        if (error) throw error;

        // 帳票が存在しない場合
        if (!data) {
          setMissing(true);
        } else {
          setReport(data);
        }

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
  if (missing) {
    notFound();
  }

  // 読み込み中・取得失敗
  if (!report) {
    return message
      ? <p role="alert">{message}</p>
      : <p role="status">読み込み中…</p>;
  }

  // 詳細画面のURL
  const detailUrl = `/documents/${id}`;

  // 帳票更新処理
  const handleSave = async (
    e: React.SubmitEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    // 二重保存防止
    if (saving) return;

    // フォームの入力内容を取得
    const form = new FormData(e.currentTarget);

    const title = String(
      form.get("title") ?? ""
    ).trim();

    // タイトルの入力確認
    if (!title) {
      setMessage("タイトルを入力してください。");
      return;
    }

    // 既存のJSONBをコピー
    const content = { ...report.content };

    // 編集した内容を反映
    for (const [key] of fields) {
      content[key] = String(form.get(key) ?? "");
    }

    setSaving(true);
    setMessage("");

    try {
      // Supabaseで帳票を更新
      const { data, error } = await supabase
        .from("documents")
        .update({
          title,
          content,
        })
        .eq("id", id)
        .eq("updated_at", report.updated_at)
        .select("id")
        .maybeSingle();

      if (error) throw error;

      // 更新対象が存在しない場合
      if (!data) {
        setMessage(
          "更新できません。別の画面で変更・削除された可能性があります。入力を控えてから再読み込みしてください。"
        );

        setSaving(false);
        return;
      }

      // 更新成功後、詳細画面へ戻る
      router.replace(detailUrl);

    } catch {
      setMessage(
        "保存に失敗しました。通信状態と更新権限を確認してください。"
      );

      setSaving(false);
    }
  };

  // 入力欄の共通スタイル
  const inputClass =
    "mt-1 min-h-11 w-full rounded-md border border-gray-400 bg-white px-3 py-2 focus:outline-2 focus:outline-blue-600";

  return (
    <form
      onSubmit={handleSave}
      className="mx-auto max-w-3xl"
    >
      <h1 className="mb-5 text-2xl font-bold">
        帳票を編集
      </h1>

      <fieldset
        disabled={saving}
        className="space-y-4"
      >

        {/* タイトル */}
        <label className="block">
          タイトル（必須）

          <input
            name="title"
            defaultValue={report.title}
            required
            className={inputClass}
          />
        </label>

        {/* 帳票内容 */}
        {fields.map(([key, label]) => {

          const props = {
            name: key,
            defaultValue: report.content[key] ?? "",
            className: inputClass,
          };

          return (
            <label key={key} className="block">
              {label}

              {key === "incident_date" ||
               key === "location" ? (
                <input {...props} />
              ) : (
                <textarea
                  {...props}
                  rows={3}
                />
              )}

            </label>
          );
        })}

        {/* エラーメッセージ */}
        {message && (
          <p role="alert" className="text-red-700">
            {message}
          </p>
        )}

        {/* 操作ボタン */}
        <div className="flex flex-wrap justify-end gap-3">

          <button
            type="button"
            onClick={() => router.replace(detailUrl)}
            className="min-h-11 rounded-md border px-4 hover:bg-gray-100"
          >
            キャンセル
          </button>

          <button
            type="submit"
            className="min-h-11 rounded-md bg-blue-600 px-4 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "保存中…" : "変更を保存"}
          </button>

        </div>

      </fieldset>
    </form>
  );
}