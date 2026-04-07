import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { rateLimit } from "@/lib/rate-limit";

const DISCOVER_LIMIT = { prefix: "discover", maxTokens: 30, refillRate: 30 / 60 };

export async function GET(request: NextRequest) {
  const limited = rateLimit(request, DISCOVER_LIMIT);
  if (limited) return limited;
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim();

    if (!q) {
      const { data, error } = await getSupabase()
        .from("agents")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) {
        return NextResponse.json(
          { error: "Failed to fetch agents", details: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json(data);
    }

    const pattern = `%${q}%`;

    const { data, error } = await getSupabase()
      .from("agents")
      .select("*")
      .or(`name.ilike.${pattern},description.ilike.${pattern}`)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: "Search failed", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json(
      { error: "Service unavailable", details: message },
      { status: 503 }
    );
  }
}
