import { NextResponse } from "next/server";

const WA_API_KEY = process.env.WA_API_KEY || "782585BAILEYS_API_KEY";
const WA_BASE = "http://127.0.0.1:8002";

async function waFetch(path: string, method: "GET" | "POST" = "GET") {
  const res = await fetch(`${WA_BASE}${path}`, {
    method,
    headers: {
      api_key: WA_API_KEY,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`WA ${res.status}: ${text}`);
  }
  return res.json();
}

export async function GET() {
  try {
    const data = await waFetch("/getConnectionState");
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { action } = await request.json();
    if (action === "connect") {
      const data = await waFetch("/connect", "POST");
      return NextResponse.json(data);
    }
    if (action === "disconnect") {
      const data = await waFetch("/disconnect", "POST");
      return NextResponse.json(data);
    }
    return NextResponse.json(
      { success: false, error: "invalid action" },
      { status: 400 }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 502 }
    );
  }
}
