import { getSupabase, Agent } from "@/lib/supabase";
import { AgentDirectory } from "./agent-directory";

export const revalidate = 0;

async function fetchAgents(): Promise<Agent[]> {
  try {
    const { data } = await getSupabase()
      .from("agents")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    return (data as Agent[]) ?? [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const agents = await fetchAgents();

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
      <AgentDirectory initialAgents={agents} />
      <footer className="border-t border-card-border px-6 py-6">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between text-xs text-muted">
          <span>
            Built by{" "}
            <a
              href="https://linkedin.com/in/jeffskafi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground/70 hover:text-accent transition-colors"
            >
              Jeff Skafi
            </a>
          </span>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/jeffskafi"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com/in/jeffskafi"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
