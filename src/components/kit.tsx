import { useEffect, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PageHeader({ title, desc, icon: Icon, children }: { title: string; desc: string; icon: LucideIcon; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, icon: Icon, hint }: { label: string; value: ReactNode; icon: LucideIcon; hint?: string }) {
  return (
    <Card className="relative overflow-hidden p-4">
      <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
        {label}
        <Icon className="size-4 text-accent-cyan" />
      </div>
      <div className="mt-2 font-mono text-3xl font-semibold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}

export type TermLine = string | { text: string; tone?: "ok" | "err" | "dim" | "cmd" | "info" };

export function Terminal({ lines, title = "bash", className, empty = "Waiting for commands…" }: { lines: TermLine[]; title?: string; className?: string; empty?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lines.length]);
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-terminal", className)}>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <span className="size-2.5 rounded-full bg-destructive/80" />
        <span className="size-2.5 rounded-full bg-warning/80" />
        <span className="size-2.5 rounded-full bg-success/80" />
        <span className="ml-2 font-mono text-xs text-muted-foreground">{title}</span>
      </div>
      <div ref={ref} className="max-h-96 min-h-40 overflow-auto p-4 font-mono text-xs leading-relaxed">
        {lines.length === 0 && <div className="text-muted-foreground">{empty}</div>}
        {lines.map((l, i) => {
          const o = typeof l === "string" ? { text: l } : l;
          return (
            <div
              key={i}
              className={cn(
                "whitespace-pre-wrap",
                o.tone === "ok" && "text-success",
                o.tone === "err" && "text-destructive",
                o.tone === "dim" && "text-muted-foreground",
                o.tone === "info" && "text-accent-cyan",
                o.tone === "cmd" && "text-primary",
              )}
            >
              {o.tone === "cmd" ? `$ ${o.text}` : o.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function JsonView({ value }: { value: unknown }) {
  const json = JSON.stringify(value, null, 2);
  const html = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g, (m, str, colon, lit, num) => {
      if (str) return colon ? `<span class="text-primary">${str}</span>${colon}` : `<span class="text-success">${str}</span>`;
      if (lit) return `<span class="text-warning">${lit}</span>`;
      if (num) return `<span class="text-accent-cyan">${num}</span>`;
      return m;
    });
  return (
    <pre
      className="max-h-[32rem] overflow-auto rounded-lg border border-border bg-terminal p-4 font-mono text-xs leading-relaxed"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const re = new RegExp(`\\b(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-primary/25 px-0.5 text-foreground">{p}</mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function StatusBadge({ status }: { status: number }) {
  const ok = status === 200;
  return (
    <span className={cn("rounded-md px-2 py-0.5 font-mono text-xs font-semibold", ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>
      {status} {ok ? "OK" : status === 404 ? "Not Found" : status === 500 ? "Server Error" : "Bad Request"}
    </span>
  );
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
