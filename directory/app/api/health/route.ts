import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    node: process.version,
    hasSupabaseUrl: !!process.env.SUPABASE_URL,
    hasSupabaseKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
}
