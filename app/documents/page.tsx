"use client";

import { useState } from "react";
import { supabase } from "@/src/utils/supabase";
import Link from "next/link";


export default function documentlist() {

  const [title,setTitle]=useState("");
  const [documents, setDocuments] = useState<string[]>([]);


    const handleAdd = () => {
    if (!title.trim()) return;

    setDocuments([...documents, title.trim()]);
    setTitle("");
  };

  const handleDelete = (index: number) => {
    setDocuments(
      documents.filter((_, i) => i !== index)
    );
  };

  return (
    <div>
        <h1 className="text-xl font-semibold">帳票一覧</h1>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">帳票名</legend>
        </fieldset>
        <input
          className="input"
          placeholder="帳票名を入力してください"
          type={"text"}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          />
    </div>
  );
}


