import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Layers, Play, SkipForward, FastForward, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Terminal, sleep, type TermLine } from "@/components/kit";
import { ARTICLES, type Article } from "@/lib/data";
import { isOk, mockApi } from "@/lib/engine";
import { pageHead, useStore, type FetchedPage } from "@/lib/store";

export const Route = createFileRoute("/pagination")({
  head: () => pageHead("Pagination Manager", "Fetch API pages sequentially until next is null and merge them."),
  component: PaginationManager,
});

function PaginationManager() {
  const s = useStore();
  const [lines, setLines] = useState<TermLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const pagesRef = useRef<FetchedPage[]>(s.fetched);
  const mergedRef = useRef<Article[]>(s.merged);
  const totalPages = Math.ceil(ARTICLES.length / s.perPage);
  const nextPage = s.fetched.length + 1;
  const finished = s.fetched.length > 0 && nextPage > totalPages;

  async function fetchPage(page: number): Promise<boolean> {
    setCurrent(page);
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page, perPage: s.perPage });
    await sleep(350 + r.ms);
    if (!isOk(r)) {
      setLines((l) => [...l, { text: `HTTP ${r.status} on page ${page}`, tone: "err" }]);
      return false;
    }
    const b = r.body;
    pagesRef.current = [...pagesRef.current, { page, count: b.data.length, ids: b.data.map((a) => a.id) }];
    mergedRef.current = [...mergedRef.current, ...b.data];
    s.setFetched(pagesRef.current);
    s.setMerged(mergedRef.current);
    setLines((l) => [...l, `Fetching page ${page}/${b.total_pages} (${b.data.length} records)`, { text: `  next = ${b.next ?? "null"}`, tone: "dim" }]);
    s.addActivity(`Fetched page ${page}/${b.total_pages} (${b.data.length} records)`, "fetch");
    if (b.next === null) {
      setLines((l) => [...l, { text: "All pages fetched successfully.", tone: "ok" }, { text: `Total records merged: ${mergedRef.current.length}`, tone: "ok" }]);
      s.addLog(`./fetch_pages.sh ${totalPages}`, [...pagesRef.current.map((p) => `Fetching page ${p.page}/${totalPages} (${p.count} records)`), "All pages fetched successfully.", `Total records merged: ${mergedRef.current.length}`]);
      setDone(true);
      toast.success(`Merged ${mergedRef.current.length} records from ${pagesRef.current.length} pages`);
      return false;
    }
    return true;
  }

  function reset() {
    pagesRef.current = [];
    mergedRef.current = [];
    s.setFetched([]);
    s.setMerged([]);
    setLines([]);
    setCurrent(null);
    setDone(false);
  }

  async function start() {
    reset();
    setBusy(true);
    setLines([{ text: `./fetch_pages.sh  (per_page=${s.perPage})`, tone: "cmd" }]);
    await fetchPage(1);
    setBusy(false);
  }
  async function next() {
    if (finished) return;
    setBusy(true);
    if (s.fetched.length === 0) setLines([{ text: `./fetch_pages.sh  (per_page=${s.perPage})`, tone: "cmd" }]);
    await fetchPage(nextPage);
    setBusy(false);
  }
  async function all() {
    setBusy(true);
    let page = nextPage;
    if (finished) {
      reset();
      page = 1;
    }
    if (page === 1) setLines([{ text: `./fetch_pages.sh  (per_page=${s.perPage})`, tone: "cmd" }]);
    while (await fetchPage(page)) page++;
    setBusy(false);
  }

  const progress = (s.fetched.length / totalPages) * 100;

  return (
    <>
      <PageHeader title="Pagination Manager" desc="Traverse /api/articles page by page and merge results" icon={Layers} />
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="w-40 space-y-1.5">
            <Label>per_page</Label>
            <Select value={String(s.perPage)} disabled={busy} onValueChange={(v) => { reset(); s.setPerPage(Number(v)); }}>
              <SelectTrigger aria-label="per_page"><SelectValue /></SelectTrigger>
              <SelectContent>{[3, 5, 10, 25].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={start} disabled={busy}><Play /> Start Fetch</Button>
            <Button variant="secondary" onClick={next} disabled={busy || finished}><SkipForward /> Fetch Next Page</Button>
            <Button variant="secondary" onClick={all} disabled={busy}><FastForward /> Fetch All Pages</Button>
            <Button variant="outline" onClick={reset} disabled={busy}><RotateCcw /> Reset</Button>
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              {busy && <Loader2 className="size-3 animate-spin" />}
              {busy && current ? `Fetching page ${current} of ${totalPages}…` : done || finished ? "Complete — next is null" : `${s.fetched.length} of ${totalPages} pages fetched`}
            </span>
            <span className="font-mono">{s.merged.length}/{ARTICLES.length} records</span>
          </div>
          <Progress value={progress} />
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Terminal title="fetch_pages.sh" lines={lines} empty="Press Start Fetch or Fetch All Pages." />
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-semibold">Pages ({totalPages} total)</h2>
          <div className="space-y-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const f = s.fetched.find((x) => x.page === p);
              return (
                <div key={p} className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${f ? "border-success/40 bg-success/5" : current === p && busy ? "border-primary bg-primary/10" : "border-border"}`}>
                  <span className="font-mono">page {p}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {f ? `${f.count} records · ids ${f.ids[0]}–${f.ids[f.ids.length - 1]}` : current === p && busy ? "fetching…" : "pending"}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold">Merged dataset ({s.merged.length} records)</h2>
        {s.merged.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing merged yet.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {s.merged.map((a) => <span key={a.id} title={a.title} className="rounded bg-muted px-2 py-0.5 font-mono text-xs">#{a.id}</span>)}
          </div>
        )}
      </Card>
    </>
  );
}
