import { NextResponse } from "next/server";
import { geminiJson } from "@/lib/gemini";
import { getOwnerContext } from "@/lib/admin";

export const runtime = "nodejs";

const schema = {
  type: "object",
  properties: {
    description_en: { type: "string" },
    description_ml: { type: "string" },
    name_ml: { type: "string" },
  },
  required: ["description_en", "description_ml"],
};

export async function POST(request: Request) {
  const { user, restaurant } = await getOwnerContext();
  if (!user || !restaurant) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const name = String(body?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Send a dish name" }, { status: 400 });

  try {
    const out = await geminiJson<{ description_en: string; description_ml: string; name_ml?: string }>(
      [
        {
          text:
            `Write a one-line menu description for a Kerala restaurant dish called "${name}". ` +
            "One line in English, one line in Malayalam script, both under 12 words, no prices, no exaggeration. " +
            "Also give the dish name in Malayalam script if it is a known dish.",
        },
      ],
      schema
    );
    return NextResponse.json(out);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not write it" }, { status: 502 });
  }
}
