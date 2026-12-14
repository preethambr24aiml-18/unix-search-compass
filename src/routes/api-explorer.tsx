import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { JsonView, PageHeader, StatusBadge, sleep } from "@/components/kit";
import { ARTICLES } from "@/lib/data";
import { mockApi, type ApiResult } from "@/lib/engine";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/api-explorer")({
  head: () => pageHead("API Explorer", "Send simulated GET /api/articles requests with page, per_page and q."),
  component: ApiExplorer,
});

function ApiExplorer() {
  const { addActivity, addLog, countApiCall } = useStore();
  const [endpoint, setEndpoint] = useState("/api/articles");
  const [page, setPage] = useState("1");
  const [perPage, setPerPage] = useState("5");
  const [q, setQ] = useState("");
  const [sim, setSim] = useState<"none" | "404" | "500">("none");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<ApiResult | null>(null);

  const url = `${endpoint}?page=${page}&per_page=${perPage}${q.trim() ? `&q=${encodeURIComponent(q.trim())}` : ""}`;

  async function send() {
    setLoading(true);
    setRes(null);
    const r = mockApi(ARTICLES, { endpoint, page: Number(page), perPage: Number(perPage), q, simulate: sim });
    await sleep(r.ms + 250);
    setRes(r);
    setLoading(false);
    countApiCall();
    addActivity(`GET ${url} → ${r.status}`, r.status === 200 ? "api" : "error");
    addLog(`curl -s "http://localhost:8080${url}" | jq`, [r.status === 200 ? `HTTP/1.1 200 OK (${r.ms} ms)` : `HTTP/1.1 ${r.status}`, JSON.stringify(r.body).slice(0, 160) + "…"]);
  }

  return (
    <>
      <PageHeader title="API Explorer" desc="Build and send requests to the mock REST endpoint" icon={Send} />
      <Card className="p-5">
        <div className="flex gap-2">
          <span className="grid shrink-0 place-items-center rounded-md bg-success/15 px-3 font-mono text-sm font-semibold text-success">GET</span>
          <Input aria-label="Endpoint" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} className="font-mono" placeholder="/api/articles" />
          <Button onClick={send} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Send />} Send Request
          </Button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="page">page</Label>
            <Input id="page" type="number" value={page} onChange={(e) => setPage(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>per_page</Label>
            <Select value={perPage} onValueChange={setPerPage}>
              <SelectTrigger aria-label="per_page"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["1", "3", "5", "10", "25", "50"].map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="q">q (optional)</Label>
            <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. backup" />
          </div>
          <div className="space-y-1.5">
            <Label>Simulate</Label>
            <Select value={sim} onValueChange={(v) => setSim(v as typeof sim)}>
              <SelectTrigger aria-label="Simulate"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Normal response</SelectItem>
                <SelectItem value="404">HTTP 404</SelectItem>
                <SelectItem value="500">HTTP 500</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-4 truncate rounded-md bg-terminal px-3 py-2 font-mono text-xs text-muted-foreground">
          $ curl -s "http://localhost:8080{url}"
        </div>
      </Card>

      <Card className="mt-6 p-5">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="text-sm font-semibold">Response</h2>
          {res && <StatusBadge status={res.status} />}
          {res && <span className="font-mono text-xs text-muted-foreground">{res.ms} ms</span>}
        </div>
        {loading && <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Waiting for response…</div>}
        {!loading && !res && <p className="py-10 text-center text-sm text-muted-foreground">Press Send Request to see the JSON response.</p>}
        {!loading && res && <JsonView value={res.body} />}
      </Card>
    </>
  );
}
