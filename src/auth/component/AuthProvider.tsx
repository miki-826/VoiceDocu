"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "@/src/utils/supabase";

// 認証状態の型定義
type AuthState =
  | "checking"
  | "signedOut"
  | "error"
  | { userId: string };

// 認証情報を共有するContext
const AuthContext = createContext<AuthState>("checking");

// 認証情報を取得するカスタムフック
export function useAuth() {
  return useContext(AuthContext);
}

// 認証状態を管理するProvider
export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [auth, setAuth] =
    useState<AuthState>("checking");

  useEffect(() => {
    let version = 0;

    // ログイン状態を監視
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_, session) => {
        const current = ++version;

        // 未ログイン
        if (!session) {
          setAuth("signedOut");
          return;
        }

        // 同じユーザーなら現在の表示を維持
        setAuth((prev) =>
          typeof prev === "object" &&
          prev.userId === session.user.id
            ? prev
            : "checking"
        );

        // アクセストークンの検証
        void supabase.auth
          .getClaims(session.access_token)
          .then(({ data, error }) => {
            if (current !== version) return;

            const userId = data?.claims?.sub;

            setAuth(
              error || !userId
                ? "error"
                : { userId }
            );
          })
          .catch(() => {
            if (current === version) {
              setAuth("error");
            }
          });
      }
    );

    // 監視の解除
    return () => {
      version++;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}