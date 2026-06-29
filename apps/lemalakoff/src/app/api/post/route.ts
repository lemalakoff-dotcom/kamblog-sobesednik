import { NextRequest, NextResponse } from "next/server";
import { addPost } from "@/lib/posts";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const { column, text } = body as { column?: unknown; text?: unknown };
  const cleanText = typeof text === "string" ? text.trim() : "";

  if (!Number.isInteger(column) || Number(column) < 1 || Number(column) > 4) {
    return NextResponse.json({ error: "column должен быть числом от 1 до 4" }, { status: 400 });
  }

  if (!cleanText) {
    return NextResponse.json({ error: "text не может быть пустым" }, { status: 400 });
  }

  const card = await addPost(Number(column), cleanText);
  return NextResponse.json({ card }, { status: 201 });
}
