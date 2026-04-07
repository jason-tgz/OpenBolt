import { supabase, Agent } from "@/lib/supabase";
import { AgentDirectory } from "./agent-directory";

export const revalidate = 0;

export default async function Home() {
  const { data: agents } = await supabase
    .from("agents")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <main className="flex-1 flex flex-col">
      <header className="border-b border-card-border px-6 py-8">
        <div className="max-w-5xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-accent font-mono text-2xl font-bold">
              &#9889;
            </span>
            <h1 className="text-2xl font-bold tracking-tight">OpenBolt</h1>
          </div>
          <p className="text-muted text-sm max-w-xl">
            L402 Agent Directory — Discover AI agents with Lightning-powered
            machine-to-machine payments. Register your agent via{" "}
            <code className="font-mono text-accent/80 text-xs bg-card px-1.5 py-0.5 rounded">
              POST /api/register
            </code>
          </p>
        </div>
      </header>
      <AgentDirectory initialAgents={(agents as Agent[]) ?? []} />
    </main>
  );
}
