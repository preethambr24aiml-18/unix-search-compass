import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { FastForward, Loader2, Server, SkipForward } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { JsonView, PageHeader, StatusBadge, Terminal, sleep, type TermLine } from "@/components/kit";
import { ARTICLES } from "@/lib/data";
import { isOk, mockApi, type ApiResult } from "@/lib/engine";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/server-search")({
  head: () => pageHead("Server-side Search", "Search on the server with the q parameter and follow next until null."),
  component: ServerSearch,
});

function ServerSearch() {
  const s = useStore();
  const [q, setQ] = useState("api");
  const [perPage, setPerPage] = useState("3");
  const [res, setRes] = useState<ApiResult | null>(null);
  const [lines, setLines] = useState<TermLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function call(page: number) {
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page, perPage: Number(perPage), q });
    await sleep(r.ms + 250);
    setRes(r);
    s.countApiCall();
    if (isOk(r)) setLines((l) => [...l, `GET ?q=${q}&page=${page}&per_page=${perPage} → ${r.body.data.length} records, next=${r.body.next ?? "null"}`]);
    else setLines((l) => [...l, { text: `HTTP ${r.status}`, tone: "err" }]);
    return r;
  }
  function validate() {
    if (!q.trim()) { setErr("Enter a search term."); return false; }
    const n = Number(perPage);
    if (!Number.isInteger(n) || n < 1 || n > 50) { setErr("per_page must be 1–50."); return false; }
    setErr(""); return true;
  }
  async function first(e?: FormEvent) {
    e?.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setLines([{ text: `./api_search.sh ${q} ${perPage}`, tone: "cmd" }]);
    await call(1);
    setBusy(false);
  }
  async function next() {
    if (!res || !isOk(res) || !res.body.next) return;
    setBusy(true);
    await call(res.body.page + 1);
    setBusy(false);
  }
  async function followAll() {
    if (!validate()) return;
    setBusy(true);
    setLines([{ text: `./api_search.sh ${q} ${perPage}`, tone: "cmd" }]);
    let page = 1;
    const out: string[] = [];
    for (;;) {
      const r = await call(page);
      if (!isOk(r)) break;
      out.push(`page ${page}: ${r.body.data.map((a) => a.id).join(", ") || "(none)"}`);
      if (!r.body.next) {
        setLines((l) => [...l, { text: `next is null — done. Total matching records: ${r.body.total}`, tone: "ok" }]);
        s.addLog(`./api_search.sh ${q} ${perPage}`, [...out, `Total matching records: ${r.body.total}`]);
        s.addActivity(`Server search q="${q}" → ${r.body.total} matches over ${r.body.total_pages} pages`, "search");
        break;
      }
      page++;
    }
    setBusy(false);
  }
  const ok = res && isOk(res) ? res.body : null;

  return (
    <>
      <PageHeader title="Server-side Search" desc="The server filters with q, then paginates only the matches" icon={Server} />
      <Card className="p-5">
        <form onSubmit={first} className="grid gap-3 sm:grid-cols-[1fr_120px_auto_auto_auto] sm:items-end">
          <div className="space-y-1.5"><Label htmlFor="sq">Search term (q)</Label><Input id="sq" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="spp">Per page</Label><Input id="spp" type="number" value={perPage} onChange={(e) => setPerPage(e.target.value)} /></div>
          <Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Server />} Search</Button>
          <Button type="button" variant="secondary" disabled={busy || !ok?.next} onClick={next}><SkipForward /> Next page</Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={followAll}><FastForward /> Follow all</Button>
        </form>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      </Card>
      {ok && (
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[["Total matches", ok.total], ["Current page", ok.page], ["Total pages", ok.total_pages], ["Next page", ok.next ? ok.page + 1 : "null"]].map(([l, v]) => (
            <Card key={l} className="p-4"><div className="text-xs uppercase tracking-wider text-muted-foreground">{l}</div><div className="mt-1 font-mono text-2xl font-semibold">{v}</div></Card>
          ))}
        </div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="min-w-0 p-5">
          <div className="mb-3 flex items-center gap-2"><h2 className="text-sm font-semibold">Raw JSON response</h2>{res && <StatusBadge status={res.status} />}</div>
          {res ? <JsonView value={res.body} /> : <p className="py-10 text-center text-sm text-muted-foreground">Run a search to see the response.</p>}
          {ok && ok.total === 0 && <p className="mt-3 text-sm text-muted-foreground">No records match “{q}”.</p>}
        </Card>
        <Terminal title="api_search.sh" lines={lines} empty="Client output appears here as it follows next." />
      </div>
    </>
  );
}
