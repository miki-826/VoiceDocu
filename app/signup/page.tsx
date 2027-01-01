"use client";
import { useState } from "react";
import { supabase } from "@/src/utils/supabase";



export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const doRegister = async (
    e: React.SubmitEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      console.log("登録結果:", data);
      console.log("エラー:", error);
      return;
    }

    alert(
      data.session
        ? "登録が完了しました"
        : "確認メールをご確認ください"
    );
  };


  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center">

      <h1 className="text-blue-700 text-2xl mb-4">VoiceDocu</h1>
      
  <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-96">
    <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">新規登録</h2>

    <p className="block text-sm text-gray-900 mb-4">登録済みの方は、<a href = "/" className="text-blue-700"> ログイン </a></p>

    <form onSubmit={doRegister}>
      <div className="mb-4">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">メールアドレス</label>
        <input
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@example.com"
          required
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div className="mb-2">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">パスワード</label>
        <input
          type="password"
          id="password"
          name="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div className="flex items-center justify-between mb-4">
          <p className="block text-sm text-gray-900">８文字以上</p>
      </div>
      <button type="submit" onClick={() => console.log("ボタンが押されました")}  className="w-full bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
        新規登録
      </button>
    </form>
  </div>
</div>
  );
}
