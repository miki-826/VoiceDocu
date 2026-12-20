"use client";
import { useState } from "react";
import { supabase } from "@/src/utils/supabase";
import { useRouter } from "next/navigation";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

    // ログインの関数
    const doLogin = async (
      e: React.SubmitEvent<HTMLFormElement>
    ) => {
      e.preventDefault();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      console.log("ログイン成功:", data.user.id);

      router.push("/documents");
    };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center">

      <h1 className="text-blue-700 text-2xl mb-4">VoiceDocu</h1>
      
  <div className="bg-white p-8 rounded-lg shadow-lg w-96">
    <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">ログイン</h2>

    <p className="block text-sm text-gray-900 mb-4">初めて使う方は、<a href = "/signup" className="text-blue-700"> 新規登録 </a></p>

    <form onSubmit={doLogin}>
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
          <input type="checkbox" id="remember" name="remember" className="h-4 w-4 accent-blue-500" />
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
