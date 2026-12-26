"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/src/utils/supabase";


export default function DocumentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("ログアウトに失敗しました");
    return;
  }

  router.replace("/");
  router.refresh();
};

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 ">
      <header className="flex justify-between border-b border-gray-200 bg-white between print:hidden">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <Link href="/documents" className="text-lg font-bold text-blue-700">
            VoiceDocu
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/documents">帳票一覧</Link>
            <Link
              href="/documents/new"
              className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700"
            >
              話して作成
            </Link>
          </nav>
        </div>
        <button onClick={handleLogout} className = "ml-auto rounded-lg px-4 py-2 hover:bg-gray-100">ログアウト</button>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 print:p-0">{children}</main>
    </div>
  );
}

