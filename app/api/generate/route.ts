import OpenAI from "openai";

const prompt = 
`
あなたは建設現場の安全担当です。
文字起こしデータをヒヤリハット報告書に整形してください。
【ルール】
・不明な情報は殻にする
・事実のみ記載すること
・対策は具体的な改善案として出力する
・簡潔にまとめること
`;

export async function POST(request: Request) {
  const transcript = await request.text();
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

return Response.json(
  JSON.parse(response.output_text)
);
}