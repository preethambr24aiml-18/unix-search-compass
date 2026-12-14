import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { History, Search, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Highlight, PageHeader } from "@/components/kit";
import { search, tokenize, type SearchResult } from "@/lib/engine";
import { cmdSearch } from "@/lib/commands";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/search")({
  head: () => pageHead("Search Engine", "AND keyword search over the inverted index, ranked by term frequency."),
  component: SearchEngine,
});

function SearchEngine() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [ran, setRan] = useState<{ q: string; terms: string[]; results: SearchResult[]; ms: number } | null>(null);

  function run(query: string) {
    setQ(query);
    const terms = Array.from(new Set(tokenize(query)));
    if (!query.trim()) return setErr("Please enter a search query.");
    if (terms.length === 0) return setErr("Query words must be at least 3 characters long.");
    setErr("");
    const t0 = performance.now();
    const results = search(s.index, s.indexSource, query);
    setRan({ q: query, terms, results, ms: performance.now() - t0 });
    s.recordSearch(query.trim());
    s.addActivity(`Search "${query.trim()}" → ${results.length} results`, "search");
    s.addLog(`./search.sh ${query.trim()}`, cmdSearch(s.index, s.indexSource, query));
  }
  const submit = (e: FormEvent) => { e.preventDefault(); run(q); };

  return (
    <>
      <PageHeader title="Search Engine" desc={`Searching ${s.indexSource.length} records via ${s.index.size} indexed terms (AND semantics)`} icon={Search} />
      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-4">
          <Card className="p-5">
            <form onSubmit={submit} className="flex gap-2">
              <Input aria-label="Search query" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: backup, shell script, api pagination" />
              <Button type="submit"><Search /> Search</Button>
            </form>
            {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {["backup", "shell script", "api", "process signals", "unicorn"].map((x) => (
                <button key={x} type="button" onClick={() => run(x)} className="rounded-full border border-border px-2.5 py-1 font-mono text-muted-foreground hover:border-primary hover:text-foreground">{x}</button>
              ))}
            </div>
          </Card>

          {ran && (
            <div className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{ran.results.length}</span> result{ran.results.length === 1 ? "" : "s"} for{" "}
              {ran.terms.map((t) => <Badge key={t} variant="secondary" className="mx-0.5 font-mono">{t}</Badge>)} in {ran.ms.toFixed(2)} ms
            </div>
          )}
          {ran && ran.results.length === 0 && (
            <Card className="p-10 text-center text-sm text-muted-foreground">No record contains every word of “{ran.q}”. Try fewer or different keywords.</Card>
          )}
          {ran?.results.map((r, i) => (
            <Card key={r.record.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-muted-foreground">#{i + 1} · article id {r.record.id}</div>
                  <h3 className="font-semibold"><Highlight text={r.record.title} terms={ran.terms} /></h3>
                </div>
                <div className="shrink-0 rounded-md bg-gradient-primary px-2.5 py-1 text-center font-mono text-primary-foreground">
                  <div className="text-[10px] uppercase">score</div>
                  <div className="text-lg font-bold leading-none">{r.score}</div>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground"><Highlight text={r.record.body} terms={ran.terms} /></p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(r.matches).map(([w, f]) => <span key={w} className="rounded bg-primary/15 px-2 py-0.5 font-mono text-xs text-primary">{w} × {f}</span>)}
              </div>
            </Card>
          ))}
        </div>
        <Card className="h-fit p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><History className="size-4" /> Search history</h2>
            {s.history.length > 0 && <Button size="icon" variant="ghost" aria-label="Clear history" onClick={s.clearHistory}><Trash2 /></Button>}
          </div>
          {s.history.length === 0 ? <p className="text-xs text-muted-foreground">No searches yet.</p> : (
            <ul className="space-y-1">
              {s.history.map((h) => (
                <li key={h}><button onClick={() => run(h)} className="w-full truncate rounded px-2 py-1 text-left font-mono text-xs hover:bg-muted">{h}</button></li>
              ))}
            </ul>
          )}
          {ran && <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={() => { setRan(null); setQ(""); }}><X /> Clear results</Button>}
        </Card>
      </div>
    </>
  );
}
