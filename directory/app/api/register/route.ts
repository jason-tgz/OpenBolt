import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabase } from "@/lib/supabase";
import { rateLimit } from "@/lib/rate-limit";

const REGISTER_LIMIT = { prefix: "register", maxTokens: 5, refillRate: 5 / 3600 };

const registerSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
  endpoint_url: z.string().url(),
  price_sats: z.number().int().min(0),
  lightning_address: z.string().min(1),
  mcp_schema: z.record(z.string(), z.unknown()).default({}),
});

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, REGISTER_LIMIT);
  if (limited) return limited;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const { data, error } = await getSupabase()
      .from("agents")
      .insert(parsed.data)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to register agent", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json(
      { error: "Service unavailable", details: message },
      { status: 503 }
    );
  }
}
