"use client";

import { useState, useCallback } from "react";
import { Agent } from "@/lib/supabase";

export function AgentDirectory({
  initialAgents,
}: {
  initialAgents: Agent[];
}) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const params = q ? `?q=${encodeURIComponent(q)}` : "";
      const res = await fetch(`/api/discover${params}`);
      if (res.ok) {
        setAgents(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query);
  };

  return (
    <section className="flex-1 px-6 py-8">
      <div className="max-w-5xl mx-auto w-full">
        <form onSubmit={handleSubmit} className="mb-8 flex gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search agents… e.g. weather, scraper, translation"
            className="flex-1 bg-card border border-card-border rounded-lg px-4 py-2.5 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-accent text-black font-semibold px-5 py-2.5 rounded-lg text-sm hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </form>

        {agents.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <p className="text-lg mb-2">No agents registered yet.</p>
            <p className="text-sm">
              Register one via{" "}
              <code className="font-mono text-accent/80 text-xs bg-card px-1.5 py-0.5 rounded">
                POST /api/register
              </code>
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function AgentCard({ agent }: { agent: Agent }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5 hover:border-accent/30 transition-colors">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h2 className="font-semibold text-base">{agent.name}</h2>
          <p className="text-muted text-sm mt-1">{agent.description}</p>
        </div>
        <span className="shrink-0 bg-accent/10 text-accent font-mono text-xs font-bold px-3 py-1.5 rounded-full">
          {agent.price_sats} sats
        </span>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted font-mono">
        <div>
          <span className="text-foreground/50 mr-1.5">endpoint</span>
          <span className="text-foreground/80">{agent.endpoint_url}</span>
        </div>
        <div>
          <span className="text-foreground/50 mr-1.5">ln</span>
          <span className="text-foreground/80">{agent.lightning_address}</span>
        </div>
      </div>
      {agent.mcp_schema &&
        Object.keys(agent.mcp_schema).length > 0 && (
          <details className="mt-3">
            <summary className="text-xs text-muted cursor-pointer hover:text-foreground transition-colors">
              Schema
            </summary>
            <pre className="mt-2 bg-background rounded-lg p-3 text-xs font-mono overflow-x-auto text-foreground/70">
              {JSON.stringify(agent.mcp_schema, null, 2)}
            </pre>
          </details>
        )}
    </div>
  );
}
