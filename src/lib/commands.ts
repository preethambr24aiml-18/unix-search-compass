import { ARTICLES, type Article } from "./data";
import { buildIndex, isOk, mockApi, postings, search, type Index } from "./engine";

export function cmdMockApi(port = 8080): string[] {
  return [`Serving mock REST API on http://localhost:${port}`, `Loaded ${ARTICLES.length} articles from articles.json`, `GET /api/articles?page=<n>&per_page=<n>&q=<term>  (per_page max 50)`];
}

export function cmdFetchPages(perPage: number): { lines: string[]; merged: Article[]; pages: { page: number; count: number; ids: number[] }[] } {
  const lines: string[] = [];
  const merged: Article[] = [];
  const pages: { page: number; count: number; ids: number[] }[] = [];
  let page = 1;
  let next: string | null = "start";
  while (next) {
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page, perPage });
    if (!isOk(r)) {
      lines.push(`curl: (22) HTTP ${r.status}`);
      break;
    }
    lines.push(`Fetching page ${page}/${r.body.total_pages} (${r.body.data.length} records)`);
    merged.push(...r.body.data);
    pages.push({ page, count: r.body.data.length, ids: r.body.data.map((a) => a.id) });
    next = r.body.next;
    page++;
  }
  lines.push("All pages fetched successfully.", `Total records merged: ${merged.length}`);
  return { lines, merged, pages };
}

export function cmdBuildIndex(index: Index): string[] {
  const p = postings(index);
  return [
    "tr -cs 'a-z0-9' '\\n' | awk 'length>=3' | sort | uniq -c",
    `Unique terms: ${index.size}`,
    `Total postings: ${p.length}`,
    "Sample postings (word record_id frequency):",
    ...p.slice(0, 6).map((x) => `  ${x.word} ${x.id} ${x.freq}`),
    "Index written to index.txt",
  ];
}

export function cmdSearch(index: Index, records: Article[], q: string): string[] {
  const res = search(index, records, q);
  if (res.length === 0) return [`No results for "${q}"`];
  return [`Results for "${q}" (AND, ${res.length} matches):`, ...res.map((r) => `  score=${r.score}  id=${r.record.id}  ${r.record.title}`)];
}

export function cmdApiSearch(q: string, perPage: number): string[] {
  const lines: string[] = [];
  let page = 1;
  let next: string | null = "start";
  let total = 0;
  while (next) {
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page, perPage, q });
    if (!isOk(r)) {
      lines.push(`HTTP ${r.status}: ${"error" in r.body ? r.body.error : ""}`);
      break;
    }
    total = r.body.total;
    lines.push(`GET /api/articles?page=${page}&per_page=${perPage}&q=${q} → ${r.body.data.length} records, next=${r.body.next ?? "null"}`);
    r.body.data.forEach((a) => lines.push(`    ${a.id}  ${a.title}`));
    next = r.body.next;
    page++;
  }
  lines.push(`Total matching records: ${total}`);
  return lines;
}

export { buildIndex };
