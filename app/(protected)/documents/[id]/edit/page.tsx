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
  created_at: string;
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
          .select("title, content, created_at, updated_at")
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

    // 報告者を反映
    content.reporter = String(
      form.get("reporter") ?? ""
    ).trim();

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
    "block w-full min-w-0 border-none bg-transparent p-3 outline-none hover:bg-blue-50 focus:bg-blue-50 focus:ring-2 focus:ring-inset focus:ring-blue-500";

  // 見出しの共通スタイル
  const thClass =
    "border border-gray-500 bg-gray-100 p-3 align-middle font-bold";

  // セルの共通スタイル
  const tdClass =
    "border border-gray-500 p-0";

  return (
    <form
      onSubmit={handleSave}
      className="mx-auto max-w-4xl"
    >

      <fieldset disabled={saving} className="min-w-0">

        {/* 操作ボタン */}
        <div className="mb-5 flex items-center gap-3">

          <button
            type="submit"
            className="rounded-md bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "保存中…" : "変更を保存"}
          </button>

          <button
            type="button"
            onClick={() => router.replace(detailUrl)}
            className="rounded-md border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 shadow-sm hover:bg-gray-100"
          >
            キャンセル
          </button>

          <span className="ml-auto rounded-md bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            編集中
          </span>

        </div>

        {/* エラーメッセージ */}
        {message && (
          <p
            role="alert"
            className="mb-4 rounded-md bg-red-50 p-3 text-red-700"
          >
            {message}
          </p>
        )}

        {/* 帳票本体 */}
        <article className="mb-4 border border-gray-400 bg-white p-4 text-gray-900 shadow-sm sm:p-8">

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
          <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">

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
                <th className={thClass}>
                  <label htmlFor="title">
                    タイトル
                  </label>
                </th>

                <td colSpan={3} className={tdClass}>
                  <input
                    id="title"
                    name="title"
                    defaultValue={report.title}
                    required
                    placeholder="タイトルを入力"
                    className={`${inputClass} font-bold`}
                  />
                </td>
              </tr>

              {/* 報告者・作成日 */}
              <tr>
                <th className={thClass}>
                  <label htmlFor="reporter">
                    報告者
                  </label>
                </th>

                <td className={tdClass}>
                  <input
                    id="reporter"
                    name="reporter"
                    defaultValue={report.content.reporter ?? ""}
                    placeholder="氏名を入力"
                    className={inputClass}
                  />
                </td>

                <th className={thClass}>
                  作成日
                </th>

                <td className="border border-gray-500 p-3">
                  {new Date(report.created_at).toLocaleDateString(
                    "ja-JP",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      weekday: "short",
                      timeZone: "Asia/Tokyo",
                    }
                  )}
                </td>
              </tr>

              {/* 発生日・発生場所・発生内容・原因・対策 */}
              {fields.map(([key, label]) => {

                const props = {
                  id: key,
                  name: key,
                  defaultValue: report.content[key] ?? "",
                  placeholder: `${label}を入力`,
                };

                return (
                  <tr key={key}>

                    {/* 項目名 */}
                    <th className={thClass}>
                      <label htmlFor={key}>
                        {label}
                      </label>
                    </th>

                    {/* 入力欄 */}
                    <td
                      colSpan={3}
                      className={`${tdClass} align-top`}
                    >

                      {key === "incident_date" ||
                       key === "location" ? (

                        <input
                          {...props}
                          className={inputClass}
                        />

                      ) : (

                        <textarea
                          {...props}
                          rows={3}
                          className={`${inputClass} resize-y ${
                            key === "incident"
                              ? "min-h-36"
                              : "min-h-24"
                          }`}
                        />

                      )}

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </article>

      </fieldset>

    </form>
  );
}