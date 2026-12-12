import { NextResponse } from "next/server";
import { geminiJson } from "@/lib/gemini";
import { getOwnerContext } from "@/lib/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          name_ml: { type: "string" },
          price: { type: "number", nullable: true },
          description_en: { type: "string" },
          description_ml: { type: "string" },
        },
        required: ["name"],
      },
    },
  },
  required: ["items"],
};

export async function POST(request: Request) {
  const { user, restaurant } = await getOwnerContext();
  if (!user || !restaurant) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) return NextResponse.json({ error: "Send a photo of the menu" }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "That photo is too large (8 MB max)" }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const mime = file.type || "image/jpeg";

  try {
    const out = await geminiJson<{ items: { name: string; name_ml?: string; price?: number | null; description_en?: string; description_ml?: string }[] }>(
      [
        {
          text:
            "This is a photo of a restaurant menu from Kerala, India. Read every dish you can see. " +
            "For each dish give: the name as printed (English or transliterated), the Malayalam name in Malayalam script, " +
            "the price as a number in rupees (null if no price is visible), and one short line in English and one in Malayalam describing it. " +
            "Do not invent dishes or prices that are not on the menu. Keep descriptions under 12 words.",
        },
        { inline_data: { mime_type: mime, data: buf.toString("base64") } },
      ],
      schema
    );
    return NextResponse.json({ items: out.items ?? [] });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not read that photo" }, { status: 502 });
  }
}
