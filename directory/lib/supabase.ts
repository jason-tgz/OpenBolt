import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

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
