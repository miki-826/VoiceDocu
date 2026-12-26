"use client";

import { Fragment, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = useAuth();
  const router = useRouter();

  // 未ログインの場合はログイン画面へ
  useEffect(() => {
    if (auth === "signedOut") {
      router.replace("/");
    }
  }, [auth, router]);

  // 認証確認中
  if (auth === "checking") {
    return (
      <p role="status">認証確認中…</p>
    );
  }

  // 未ログイン
  if (auth === "signedOut") {
    return null;
  }

  // 認証エラー
  if (auth === "error") {
    return (
      <p role="alert">
        認証に失敗しました。再読み込みしてください。
      </p>
    );
  }

  // ログイン済み
  return (
    <Fragment key={auth.userId}>
      {children}
    </Fragment>
  );
}