import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, TerminalSquare, Trash2, TriangleAlert } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, Terminal, type TermLine } from "@/components/kit";
import { cmdApiSearch, cmdBuildIndex, cmdFetchPages, cmdMockApi, cmdSearch } from "@/lib/commands";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/logs")({
  head: () => pageHead("Execution Logs", "Simulated Bash command demonstrations for the project scripts."),
  component: Logs,
});

function Logs() {
  const s = useStore();
  const [running, setRunning] = useState(false);
  const commands: { cmd: string; run: () => string[] }[] = [
    { cmd: "python3 mock_api.py 8080", run: () => cmdMockApi(8080) },
    { cmd: `./fetch_pages.sh ${Math.ceil(25 / s.perPage)}`, run: () => {
      const r = cmdFetchPages(s.perPage);
      s.setFetched(r.pages); s.setMerged(r.merged);
      s.addActivity(`Fetched all ${r.pages.length} pages (${r.merged.length} records)`, "fetch");
      return r.lines;
    } },
    { cmd: "./build_index.sh", run: () => cmdBuildIndex(s.index) },
    { cmd: "./search.sh backup", run: () => { s.recordSearch("backup"); return cmdSearch(s.index, s.indexSource, "backup"); } },
    { cmd: "./search.sh shell script", run: () => { s.recordSearch("shell script"); return cmdSearch(s.index, s.indexSource, "shell script"); } },
    { cmd: "./api_search.sh api 3", run: () => cmdApiSearch("api", 3) },
  ];
  async function runAll() {
    setRunning(true);
    for (const c of commands) {
      s.addLog(c.cmd, c.run());
      await new Promise((r) => setTimeout(r, 300));
    }
    setRunning(false);
  }
  const lines: TermLine[] = s.logs.flatMap((l) => [
    { text: `[${l.time}]`, tone: "dim" as const },
    { text: l.cmd, tone: "cmd" as const },
    ...l.lines.map((t) => ({ text: t, tone: /success|fetched successfully|written/i.test(t) ? ("ok" as const) : /^HTTP [45]|No results|curl:/.test(t) ? ("err" as const) : undefined })).map((x) => (x.tone ? { text: x.text, tone: x.tone } : x.text)),
    "",
  ]);
  return (
    <>
      <PageHeader title="Execution Logs" desc="Terminal record of every action in this session" icon={TerminalSquare}>
        <Button onClick={runAll} disabled={running}><Play /> Run full demo</Button>
        <Button variant="outline" onClick={s.clearLogs}><Trash2 /> Clear</Button>
      </PageHeader>
      <div className="mb-4 flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2 text-sm text-warning">
        <TriangleAlert className="size-4 shrink-0" /> Simulated Bash command demonstrations — output is computed in the browser, not real shell execution.
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-4">
          <h2 className="mb-3 text-sm font-semibold">Commands</h2>
          <div className="space-y-1.5">
            {commands.map((c) => (
              <button key={c.cmd} onClick={() => s.addLog(c.cmd, c.run())} className="flex w-full items-center gap-2 rounded-md border border-border px-2.5 py-2 text-left font-mono text-xs hover:border-primary">
                <Play className="size-3 shrink-0 text-success" /> <span className="truncate">{c.cmd}</span>
              </button>
            ))}
          </div>
        </Card>
        <Terminal title="student@unix-lab: ~/bcs515c (simulated)" lines={lines} className="[&>div:last-child]:max-h-[36rem]" empty="No commands run yet. Click a command or Run full demo." />
      </div>
    </>
  );
}
