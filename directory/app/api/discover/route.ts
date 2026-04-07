import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    const { data, error } = await supabase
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

  const { data, error } = await supabase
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
}
