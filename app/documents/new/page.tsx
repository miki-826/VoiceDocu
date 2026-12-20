"use client";

import { useState, useMemo } from "react";
import { useSpeechRecognition } from "@/src/hooks/useSpeechRecognition";
import type { SpeechRecognitionOptions } from "@/src/types/SpeechRecognition";

export default function NewDocument() {
  // UI から渡すオプション（必要最低限）
  const lang = "ja-JP";
  const silenceTimeoutMs = 3000;
  const maxListeningMs = 60000;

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
    listening,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    abortListening,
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
        <section className="rounded-xl border p-4">
          <h2 className="mb-3 font-semibold">コントロール</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={startListening}
              disabled={!browserSupportsSpeechRecognition || listening}
              className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
            >
              開始
            </button>
            <button
              onClick={stopListening}
              disabled={!browserSupportsSpeechRecognition || !listening}
              className="rounded-lg bg-gray-800 px-4 py-2 text-white disabled:opacity-50"
            >
              停止
            </button>
            <button
              onClick={abortListening}
              disabled={!browserSupportsSpeechRecognition || !listening}
              className="rounded-lg bg-gray-600 px-4 py-2 text-white disabled:opacity-50"
            >
              中断
            </button>
            <button
              onClick={resetTranscript}
              className="rounded-lg border px-4 py-2"
            >
              クリア
            </button>
          </div>

          {/* ステータス表示 */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border px-3 py-1">
              状態: <strong>{status}</strong>
            </span>
            <span
              className={
                "rounded-full px-3 py-1 " +
                (listening
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600")
              }
            >
              {listening ? "リスニング中" : "⏸ 待機中"}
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
        <section className="rounded-xl border p-4">
          <h2 className="mb-3 font-semibold">結果（Transcript）</h2>
          <textarea
            className="h-40 w-full resize-none rounded-lg border p-3 font-mono text-sm"
            value={transcript}
            readOnly
            placeholder="ここに文字起こし結果が表示されます…"
          />
        </section>

        <footer className="text-xs text-gray-500">
          ※ マイク権限が必要です。HTTPS での動作を推奨します（localhostは可）。
        </footer>
      </div>
    </div>
  );
}