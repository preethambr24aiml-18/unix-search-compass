import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Hammer, ListTree } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Stat } from "@/components/kit";
import { cmdBuildIndex } from "@/lib/commands";
import { pageHead, useStore } from "@/lib/store";
import { toast } from "sonner";
import { Hash, ListOrdered, Database } from "lucide-react";

export const Route = createFileRoute("/inverted-index")({
  head: () => pageHead("Inverted Index", "The generated word → record_id → frequency postings table."),
  component: InvertedIndex,
});

const PER = 15;

function InvertedIndex() {
  const s = useStore();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? s.postingList.filter((p) => p.word.includes(n)) : s.postingList;
  }, [q, s.postingList]);
  const top = useMemo(
    () => Array.from(s.index.entries()).map(([w, m]) => ({ w, total: Array.from(m.values()).reduce((a, b) => a + b, 0), docs: m.size })).sort((a, b) => b.total - a.total).slice(0, 10),
    [s.index],
  );
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const cur = Math.min(page, pages);
  const max = top[0]?.total ?? 1;

  function rebuild() {
    s.addLog("./build_index.sh", cmdBuildIndex(s.index));
    s.addActivity(`Built index: ${s.index.size} terms, ${s.postingList.length} postings`, "index");
    toast.success(`Index built from ${s.indexSource.length} records`);
  }

  return (
    <>
      <PageHeader title="Inverted Index" desc="lowercase → strip punctuation → split → drop words < 3 chars → count per record" icon={ListTree}>
        <Button onClick={rebuild}><Hammer /> Run build_index.sh</Button>
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Unique terms" value={s.index.size} icon={Hash} />
        <Stat label="Total postings" value={s.postingList.length} icon={ListOrdered} />
        <Stat label="Source records" value={s.indexSource.length} icon={Database} hint={s.merged.length ? "merged dataset" : "local JSON"} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card className="min-w-0 p-5">
          <Input aria-label="Find indexed word" placeholder="Find an indexed word…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <div className="mt-2 text-xs text-muted-foreground">{rows.length} postings</div>
          <Table className="mt-2 font-mono text-xs">
            <TableHeader><TableRow><TableHead>Word</TableHead><TableHead>Record ID</TableHead><TableHead>Frequency</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 && <TableRow><TableCell colSpan={3} className="py-8 text-center text-muted-foreground">“{q}” is not in the index.</TableCell></TableRow>}
              {rows.slice((cur - 1) * PER, cur * PER).map((p) => (
                <TableRow key={`${p.word}-${p.id}`}><TableCell className="text-primary">{p.word}</TableCell><TableCell>{p.id}</TableCell><TableCell>{p.freq}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            Page {cur} of {pages}
            <div className="flex gap-1">
              <Button size="sm" variant="outline" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>Previous</Button>
              <Button size="sm" variant="outline" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>Next</Button>
            </div>
          </div>
        </Card>
        <Card className="h-fit p-5">
          <h2 className="mb-3 text-sm font-semibold">Most frequent words</h2>
          <div className="space-y-2">
            {top.map((t) => (
              <button key={t.w} onClick={() => { setQ(t.w); setPage(1); }} className="block w-full text-left">
                <div className="flex justify-between font-mono text-xs"><span>{t.w}</span><span className="text-muted-foreground">{t.total} in {t.docs} docs</span></div>
                <div className="mt-1 h-1.5 rounded bg-muted"><div className="h-full rounded bg-gradient-primary" style={{ width: `${(t.total / max) * 100}%` }} /></div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
