const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const ENDPOINT = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };

/** One call to Google AI Studio. Server only: the key never leaves this process. */
export async function geminiJson<T>(parts: GeminiPart[], schema: object): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI is not configured on this server");

  const res = await fetch(ENDPOINT(MODEL), {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("gemini error", res.status, body.slice(0, 400));
    throw new Error(res.status === 429 ? "The AI is busy right now, try again in a minute" : "The AI could not answer");
  }

  const json = await res.json();
  const text: string | undefined = json?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).filter(Boolean).join("");
  if (!text) throw new Error("The AI returned nothing");
  return JSON.parse(text) as T;
}
