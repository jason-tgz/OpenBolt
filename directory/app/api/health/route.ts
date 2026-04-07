export async function GET() {
  return new Response(
    JSON.stringify({
      status: "ok",
      node: process.version,
      hasSupabaseUrl: !!process.env.SUPABASE_URL,
      hasSupabaseKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      ts: Date.now(),
    }),
    { headers: { "content-type": "application/json" } }
  );
}
