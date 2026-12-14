import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDown01, ArrowUp10, Database, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/kit";
import { ARTICLES, ALL_TAGS, type Article } from "@/lib/data";
import { tokenize } from "@/lib/engine";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/dataset")({
  head: () => pageHead("Dataset", "Browse, filter and sort the 25 Unix articles."),
  component: Dataset,
});

const PER = 8;

function Dataset() {
  const { merged } = useStore();
  const source = merged.length > 0 ? merged : ARTICLES;
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("all");
  const [asc, setAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Article | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return source
      .filter((a) => tag === "all" || a.tags.includes(tag))
      .filter((a) => !needle || `${a.id} ${a.title} ${a.body} ${a.tags.join(" ")}`.toLowerCase().includes(needle))
      .sort((a, b) => (asc ? a.id - b.id : b.id - a.id));
  }, [source, q, tag, asc]);
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const cur = Math.min(page, pages);
  const view = rows.slice((cur - 1) * PER, cur * PER);

  return (
    <>
      <PageHeader title="Dataset" desc={merged.length > 0 ? `Showing the ${merged.length} records merged from API pages` : "Showing local articles.json — fetch pages to use the merged dataset"} icon={Database}>
        {merged.length === 0 && <Button asChild variant="secondary" size="sm"><Link to="/pagination">Fetch pages</Link></Button>}
      </PageHeader>
      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input aria-label="Search records" placeholder="Search records…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <Select value={tag} onValueChange={(v) => { setTag(v); setPage(1); }}>
            <SelectTrigger className="sm:w-48" aria-label="Filter by tag"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tags</SelectItem>
              {ALL_TAGS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setAsc(!asc)}>{asc ? <ArrowDown01 /> : <ArrowUp10 />} ID {asc ? "ascending" : "descending"}</Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">{rows.length} of {source.length} records</div>
        <div className="mt-3 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">ID</TableHead><TableHead>Title</TableHead><TableHead>Tags</TableHead><TableHead className="hidden md:table-cell">Description</TableHead><TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {view.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No records match your filters.</TableCell></TableRow>}
              {view.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono">{a.id}</TableCell>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell><div className="flex flex-wrap gap-1">{a.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}</div></TableCell>
                  <TableCell className="hidden max-w-sm truncate text-muted-foreground md:table-cell">{a.body}</TableCell>
                  <TableCell><Button size="icon" variant="ghost" aria-label={`View article ${a.id}`} onClick={() => setOpen(a)}><Eye /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Page {cur} of {pages}</span>
          <div className="flex gap-1">
            <Button size="sm" variant="outline" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>Previous</Button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <Button key={p} size="sm" variant={p === cur ? "default" : "ghost"} onClick={() => setPage(p)}>{p}</Button>
            ))}
            <Button size="sm" variant="outline" disabled={cur >= pages} onClick={() => setPage(cur + 1)}>Next</Button>
          </div>
        </div>
      </Card>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent>
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>#{open.id} · {open.title}</DialogTitle>
                <DialogDescription>Full article record</DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-1">{open.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
              <p className="text-sm leading-relaxed">{open.body}</p>
              <div className="font-mono text-xs text-muted-foreground">{tokenize(`${open.title} ${open.body}`).length} indexable tokens</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
