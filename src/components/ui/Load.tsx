import React from 'react';

export default function Loading({ text = '読み込み中...' }: { text?: string }) {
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
</div>
  );
}



