import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity as ActIcon, Database, FileStack, Hash, ListOrdered, Rows3, Search, ArrowRight, Globe, Layers, Braces, Merge, ListTree, Trophy } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PageHeader, Stat } from "@/components/kit";
import { pageHead, useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => pageHead("Overview", "Live dashboard of fetched pages, merged records, index size and searches."),
  component: Overview,
});

const flow = [
  { label: "REST API", icon: Globe, to: "/api-explorer" },
  { label: "Pagination", icon: Layers, to: "/pagination" },
  { label: "JSON Collection", icon: Braces, to: "/dataset" },
  { label: "Data Merging", icon: Merge, to: "/pagination" },
  { label: "Inverted Index", icon: ListTree, to: "/inverted-index" },
  { label: "Ranked Results", icon: Trophy, to: "/search" },
] as const;

function Overview() {
  const s = useStore();
  const top = Array.from(s.index.entries())
    .map(([word, m]) => ({ word, freq: Array.from(m.values()).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.freq - a.freq)
    .slice(0, 8);
  const done = { "/api-explorer": s.apiCalls > 0, "/pagination": s.fetched.length > 0, "/dataset": s.merged.length > 0, "/inverted-index": s.merged.length > 0, "/search": s.searches > 0 } as Record<string, boolean>;
  return (
    <>
      <PageHeader title="Overview" desc="Unix API pagination & search engine — live project metrics" icon={ActIcon}>
        <Button asChild><Link to="/pagination">Start fetching <ArrowRight /></Link></Button>
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Stat label="Total records" value={s.merged.length} icon={Database} hint="merged from API" />
        <Stat label="Pages fetched" value={s.fetched.length} icon={FileStack} />
        <Stat label="Per page" value={s.perPage} icon={Rows3} />
        <Stat label="Unique terms" value={s.index.size} icon={Hash} hint={s.merged.length ? "from merged data" : "from local JSON"} />
        <Stat label="Postings" value={s.postingList.length} icon={ListOrdered} />
        <Stat label="Searches" value={s.searches} icon={Search} />
      </div>

      <Card className="mt-6 p-5">
        <h2 className="mb-4 text-sm font-semibold">Processing workflow</h2>
        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {flow.map((f, i) => (
            <div key={f.label} className="flex flex-col items-center gap-2 min-w-0 lg:flex-1 lg:flex-row">
              <Link to={f.to} className={`flex w-full items-center gap-2 rounded-lg border p-3 text-sm transition-colors hover:border-primary ${done[f.to] ? "border-primary/50 bg-primary/10" : "border-border bg-muted/40"}`}>
                <f.icon className="size-4 shrink-0 text-accent-cyan" />
                <span className="truncate">{f.label}</span>
              </Link>
              {i < flow.length - 1 && <ArrowRight className="size-4 shrink-0 rotate-90 text-muted-foreground lg:rotate-0" />}
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Top indexed terms (total frequency)</h2>
          <ChartContainer config={{ freq: { label: "Frequency", color: "var(--chart-1)" } }} className="h-64 w-full">
            <BarChart data={top}>
              <CartesianGrid vertical={false} strokeOpacity={0.15} />
              <XAxis dataKey="word" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="freq" fill="var(--color-freq)" radius={4} isAnimationActive={false} />
            </BarChart>
          </ChartContainer>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Recent activity</h2>
          {s.activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet. Send an API request or fetch pages to get started.</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-auto font-mono text-xs">
              {s.activity.map((a, i) => (
                <li key={i} className="flex gap-3">
                  <span className="shrink-0 text-muted-foreground">{a.time}</span>
                  <span className={a.kind === "error" ? "text-destructive" : a.kind === "search" ? "text-accent-cyan" : "text-foreground"}>{a.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
