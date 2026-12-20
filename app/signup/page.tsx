import Image from "next/image";

export default function Home() {
  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center">

      <h1 className="text-blue-700 text-2xl mb-4">VoiceDocu</h1>
      
  <div className="bg-white p-8 rounded-lg shadow-lg w-96">
    <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">新規登録</h2>

    <p className="block text-sm text-gray-900 mb-4">登録済みの方は、<a href = "/" className="text-blue-700"> ログイン </a></p>

    <form action="#" method="POST">
      <div className="mb-4">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">メールアドレス</label>
        <input
          type="email"
          id="email"
          name="email"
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
          required
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div className="flex items-center justify-between mb-4">
          <label htmlFor="remember" className="block text-sm text-gray-900">８文字以上</label>
      </div>
      <button type="submit" className="w-full bg-blue-500 text-white py-2 px-4 rounded-md shadow hover:bg-blue-600">
        ログイン
      </button>
    </form>
  </div>
</div>
  );
}
