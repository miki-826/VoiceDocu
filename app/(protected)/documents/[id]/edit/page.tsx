"use client"; // ← 1. 必ずファイルの1行目に書く

import { useParams } from "next/navigation";

export default function EditDocumentPage() {
  // ← 2. useParams はコンポーネントの「中」で呼び出す
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      {/* ここに編集画面の中身を書く */}
      編集対象ID: {id}
    </div>
  );
}