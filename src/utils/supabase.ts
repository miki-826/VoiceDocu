import { createClient } from "@supabase/supabase-js";

//- localStorage：端末内で継続的に認証情報を保存する
//- sessionStorage：端末内で一時的に認証情報を保存する


// カスタムストレージの作成
const customStorage = {

  // データ取得
  getItem: (key: string) => {
    //ブラウザでない場合は何もしない
    if (typeof window === "undefined") return null;

    //セッションストレージからキーを取得、なければローカルストレージから
    return sessionStorage.getItem(key)
      ?? localStorage.getItem(key);
  },

    //セッションのキーをチェック状態に応じて保存
  setItem: (key: string, value: string) => {
    //ブラウザでない場合は何もしない
    if (typeof window === "undefined") return;

    // チェック状態を取得
    const rememberMe = localStorage.getItem("rememberMe");

    if (rememberMe === "true") {
      // チェックあり→ローカルへ保存
      localStorage.setItem(key, value);
      sessionStorage.removeItem(key);
    } else {
      // チェックなし→セッションへ保存
      sessionStorage.setItem(key, value);
      localStorage.removeItem(key);
    }
  },

  // キーの削除
  removeItem: (key: string) => {
    //ブラウザでない場合は何もしない
    if (typeof window === "undefined") return;

    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

// Supabaseクライアントの作成
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_API_KEY!,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      storage: customStorage,
    },
  }
);