import { NextResponse } from "next/server";

export async function parseJsonBody(
  request: Request
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse }
> {
  const raw = await request.text();
  if (!raw.trim()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request body cannot be empty." },
        { status: 400 }
      ),
    };
  }
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      ),
    };
  }
}
