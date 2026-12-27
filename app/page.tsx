"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/src/utils/supabase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/auth/component/AuthProvider";

export default function Home() {
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const router = useRouter();
const auth = useAuth();

//セッション設定用のボタン
const [rememberMe, setRememberMe] = useState(false);

// ログイン済みなら帳票一覧へ
useEffect(() => {
  if (typeof auth === "object") {
    router.replace("/documents");
  }
}, [auth, router]);

// ログイン処理
const doLogin = async (
  e: React.SubmitEvent<HTMLFormElement>
) => {
  e.preventDefault();
  
  
  //ローカルストレージへログイン保持を保存
  localStorage.setItem("rememberMe", String(rememberMe));

  const { error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) {
    alert(error.message);
  }
};

// 認証確認中
if (
  auth === "checking" ||
  typeof auth === "object"
) {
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
    <span>ログイン状態を確認中</span>

    <div className="flex gap-1">
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600 [animation-delay:-0.3s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600 [animation-delay:-0.15s]" />
      <span className="h-1 w-1 animate-bounce rounded-full bg-gray-600" />
    </div>
  </div>
</div>
  );
}

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center">

      <h1 className="text-blue-700 text-2xl mb-4">VoiceDocu</h1>
      
  <div className="bg-white p-8 rounded-lg shadow-lg w-96">
    <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">ログイン</h2>

    <p className="block text-sm text-gray-900 mb-4">初めて使う方は、<a href = "/signup" className="text-blue-700"> 新規登録 </a></p>

    <form onSubmit={doLogin}>
      {auth === "error" && (
  <p role="alert" className="text-red-700">
    認証に失敗しました。もう一度ログインしてください。
  </p>
)}
      <div className="mb-4">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">メールアドレス</label>
        <input
          type="email"
          id="email"
          name="email"
          placeholder="your@example.com"
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div className="mb-6">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">パスワード</label>
        <input
          type="password"
          id="password"
          name="password"
          placeholder="••••••••"
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} id="remember" name="remember" className="h-4 w-4 accent-blue-500" />
          <label htmlFor="remember" className="ml-2 block text-sm text-gray-900">ログイン状態を保持</label>
        </div>
      </div>
      <button type="submit" className="w-full bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
        ログイン
      </button>
    </form>
  </div>
</div>
  );
}
