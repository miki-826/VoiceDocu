"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSpeechRecognition } from "@/src/hooks/useSpeechRecognition";
import type { SpeechRecognitionOptions } from "@/src/types/SpeechRecognition";
import { supabase } from "@/src/utils/supabase";
import AuthGuard from "@/src/auth/component/AuthGuard";
import Loading from '@/src/components/ui/Load';


export default function NewDocumentPage() {
  return (
    <AuthGuard>
      <NewDocument />
    </AuthGuard>
  );
}

function NewDocument() {
  // UI から渡すオプション（必要最低限）
  const lang = "ja-JP";
  const silenceTimeoutMs = 3000;
  const maxListeningMs = 60000;


  //文字起こしデータの送信 
const generateReport = async () => {
  // ログイン情報を取得
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    window.location.replace("/");
    return;
  }

  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: transcript,
  });

  if (response.status === 401) {
    window.location.replace("/");
    return;
  }

  if (!response.ok) {
    alert("帳票の生成に失敗しました");
    return;
  }

  const data = await response.json();
  setDocument(data);
};


    const [document, setDocument] = useState({
      title: "",
      incident_date: "",
      location: "",
      incident: "",
      cause: "",
      countermeasure: "",
  });

  const router = useRouter();

// 保存状態
const [saving, setSaving] = useState(false);

// 保存エラー
const [saveError, setSaveError] = useState("");

// 帳票保存処理
const handleSave = async () => {

  // 二重保存防止
  if (saving) return;
  
  // タイトルと帳票内容を分離
  const { title, ...content } = document;

  // タイトルの入力チェック
  if (!title.trim()) {
    setSaveError("タイトルを入力してください。");
    return;
  }

  setSaving(true);
  setSaveError("");

  try {
    // Supabaseに保存
    const { error } = await supabase
      .from("documents")
      .insert({
        title: title.trim(),
        document_type: "near_miss",
        content,
        status: "completed",
      });

    if (error) throw error;

  } catch {
    setSaveError(
      "保存できませんでした。ログイン状態と通信環境を確認してください。"
    );

    setSaving(false);
    return;
  }

  // ここから保存成功時の処理
  setSaving(false);
  resetTranscript();

  // 保存成功後に帳票一覧へ移動
  router.replace("/documents");
};


  // 音声認識設定
  const options = useMemo<SpeechRecognitionOptions>(
    () => ({
      lang,
      silenceTimeoutMs,
      maxListeningMs,
      continuous: true,
      interimResults: true,
    }),
    [lang, silenceTimeoutMs, maxListeningMs]
  );

  const {
    transcript,
    setTranscript,
    listening,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    abortListening,
    canCancel,
    resetTranscript,
    status,
    errorMessage,
  } = useSpeechRecognition(options);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
    } catch {
      // no-op
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold">帳票作成</h1>
      <div className="mx-auto max-w-3xl space-y-6 p-4">
          <p className="text-sm text-gray-500">
            文字起こしで作成します。
          </p>
          {!browserSupportsSpeechRecognition && (
            <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
              お使いのブラウザは Web Speech API（SpeechRecognition）をサポートしていません。
              Chrome系ブラウザでお試しください。
            </p>
          )}

        {/* コントロール */}
        <section className="rounded-xl border-2 border-gray-500  p-4 ">
          <h2 className="mb-3 font-semibold">コントロール</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={startListening}
              disabled={!browserSupportsSpeechRecognition || listening}
              className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600"
            >
              開始
            </button>
            <button
              onClick={stopListening}
              disabled={!browserSupportsSpeechRecognition || !listening}
              className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600"
            >
              停止
            </button>
            <button
              onClick={abortListening}
              disabled={!browserSupportsSpeechRecognition || !listening}
              className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600"
            >
              取り消す
            </button>
            <button
            onClick={abortListening}
            disabled={!canCancel}
              className="bg-white-500 text-black py-2 px-4 rounded-md shadow hover:bg-gray-600"
            >
              クリア
            </button>
          </div>

          {/* ステータス表示 */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span
              className={
                "rounded-full px-3 py-1 " +
                (listening
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600")
              }
            >
              {listening ? "リスニング中" : "待機中"}
            </span>
            <span className="text-gray-500">Lang: {lang}</span>
          </div>

          {errorMessage && (
            <p className="mt-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
              {errorMessage}
            </p>
          )}
        </section>

        {/* 結果 */}
        <section className="rounded-xl border-2 border-gray-500 p-4">
          <h2 className="mb-3 font-semibold">結果（Transcript）</h2>
          <textarea
            className="h-40 w-full resize-none rounded-lg border-2 border-gray-500 p-3 font-mono text-sm"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            readOnly={listening}
            placeholder="ここに文字起こし結果が表示されます…"
          />
        </section>
          <div className="flex items-center gap-4 justify-between">
            <p className="text-xs text-gray-500">
              ※ マイク権限を許可して利用してください。
            </p>
            <button 
            onClick={generateReport}
            disabled={listening || !transcript.trim()}
            className="bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
              帳票にする
            </button>
        </div>

      {/* 帳票入力欄 */}
        <section className="w-full rounded-xl border-2 border-gray-500 p-4 flex flex-col gap-4">
          <div>
            <h2 className="mb-1 font-semibold">タイトル</h2>
            <input
            className="input w-full"
            placeholder="タイトル"
            type={"text"}
            value={document.title}
            onChange={(e) =>
              setDocument((prev) => ({
              ...prev,
        title: e.target.value,
          }))
        }
            />
            </div>

          <div>
          <h2 className="mb-1 font-semibold">発生日</h2>
          <input
            className="input w-full"
            placeholder="発生日"
            type={"text"}
            value={document.incident_date}
            onChange={(e) =>
            setDocument((prev) => ({
            ...prev,
            incident_date: e.target.value,
              }))
            }
            />
          </div>

          <div>
          <h2 className="mb-1 font-semibold">発生場所</h2>
          <input
            className="input w-full"
            placeholder="発生場所"
            type={"text"}
            value={document.location}
            onChange={(e) =>
            setDocument((prev) => ({
            ...prev,
            location: e.target.value,
              }))
            }
            />
          </div>
        
          <div>
          <h2 className="mb-1 font-semibold">発生内容</h2>
          <input
            className="input w-full"
            placeholder="発生内容"
            type={"text"}
            value={document.incident}
            onChange={(e) =>
            setDocument((prev) => ({
            ...prev,
            incident: e.target.value,
              }))
            }
            />
          </div>


          <div>
          <h2 className="mb-1 font-semibold">原因</h2>
          <input
            className="input w-full"
            placeholder="原因"
            type={"text"}
            value={document.cause}
            onChange={(e) =>
            setDocument((prev) => ({
            ...prev,
            cause: e.target.value,
              }))
            }
            />
          </div>

          <div>
          <h2 className="mb-1 font-semibold">対策する</h2>
          <input
            className="input w-full"
            placeholder="対策する"
            type={"text"}
            value={document.countermeasure}
            onChange={(e) =>
            setDocument((prev) => ({
            ...prev,
            countermeasure: e.target.value,
              }))
            }
            />
          </div>

          <div className="flex flex-col items-end gap-2">

        {/* エラー表示 */}
        {saveError && (
          <p role="alert" className="text-red-700">
            {saveError}
          </p>
        )}

        {/* 保存ボタン */}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="min-h-11 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "保存中…" : "保存する"}
          </button>
        </div>
        </section>
      </div>
    </div>
  );
}