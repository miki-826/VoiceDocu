import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

const prompt = `
あなたは建設現場の安全担当です。
文字起こしデータをヒヤリハット報告書に整形してください。
【ルール】
・不明な情報は空文字にする
・事実のみ記載すること
・対策は具体的な改善案として出力する
・簡潔にまとめること
`;

export async function POST(request: Request) {
  // 1. アクセストークンを取得
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer (\S+)$/i)?.[1];

  if (!token) {
    return Response.json(
      { error: "ログインが必要です" },
      { status: 401 }
    );
  }

  try {
    // 2. Supabaseでユーザーを確認
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_API_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return Response.json(
        { error: "認証に失敗しました" },
        { status: 401 }
      );
    }

    // 3. 文字起こしデータを受け取る
    const transcript = (await request.text()).trim();

    if (!transcript) {
      return Response.json(
        { error: "文字起こしデータが空です" },
        { status: 400 }
      );
    }

    //API制限確認
    if (data.user.app_metadata?.permission !== 1) {
  return Response.json(
    { error: "AI生成APIの利用権限がありません" },
    { status: 403 }
  );
}

    // 4. OpenAIで帳票を生成
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: prompt,
      input: transcript,
      text: {
        format: {
          type: "json_schema",
          name: "incident_report",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              incident_date: { type: "string" },
              location: { type: "string" },
              incident: { type: "string" },
              cause: { type: "string" },
              countermeasure: { type: "string" },
            },
            required: [
              "title",
              "incident_date",
              "location",
              "incident",
              "cause",
              "countermeasure",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    // 5. 生成した帳票を画面に返す
    if (response.status !== "completed" || !response.output_text) {
      return Response.json(
        { error: "帳票を生成できませんでした" },
        { status: 502 }
      );
    }

    return Response.json(JSON.parse(response.output_text));

  } catch {
    return Response.json(
      { error: "帳票の生成中にエラーが発生しました" },
      { status: 500 }
    );
  }
}