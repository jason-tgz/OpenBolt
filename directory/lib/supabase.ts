import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
      );
    }
    _client = createClient(url, key);
  }
  return _client;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  endpoint_url: string;
  price_sats: number;
  lightning_address: string;
  mcp_schema: Record<string, unknown>;
  created_at: string;
}
