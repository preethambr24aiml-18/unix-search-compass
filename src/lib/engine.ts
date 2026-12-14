import type { Article } from "./data";

export type Posting = { word: string; id: number; freq: number };
export type Index = Map<string, Map<number, number>>;

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w.length >= 3);
}

export function buildIndex(records: Article[]): Index {
  const index: Index = new Map();
  for (const r of records) {
    for (const w of tokenize(`${r.title} ${r.body}`)) {
      let post = index.get(w);
      if (!post) {
        post = new Map();
        index.set(w, post);
      }
      post.set(r.id, (post.get(r.id) ?? 0) + 1);
    }
  }
  return index;
}

export function postings(index: Index): Posting[] {
  const out: Posting[] = [];
  for (const [word, m] of index) for (const [id, freq] of m) out.push({ word, id, freq });
  return out.sort((a, b) => a.word.localeCompare(b.word) || a.id - b.id);
}

export type SearchResult = { record: Article; score: number; matches: Record<string, number> };

/** AND search: every query term must appear; score = sum of term frequencies. */
export function search(index: Index, records: Article[], query: string): SearchResult[] {
  const terms = Array.from(new Set(tokenize(query)));
  if (terms.length === 0) return [];
  const lists = terms.map((t) => index.get(t));
  if (lists.some((l) => !l)) return [];
  const first = lists[0]!;
  const results: SearchResult[] = [];
  for (const id of first.keys()) {
    if (!lists.every((l) => l!.has(id))) continue;
    const record = records.find((r) => r.id === id);
    if (!record) continue;
    const matches: Record<string, number> = {};
    let score = 0;
    terms.forEach((t, i) => {
      const f = lists[i]!.get(id) ?? 0;
      matches[t] = f;
      score += f;
    });
    results.push({ record, score, matches });
  }
  return results.sort((a, b) => b.score - a.score || a.record.id - b.record.id);
}

export type ApiResponse = {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  next: string | null;
  q?: string;
  data: Article[];
};

export type ApiResult = { status: number; ms: number; body: ApiResponse | { error: string; status: number } };

export function mockApi(
  records: Article[],
  opts: { endpoint: string; page: number; perPage: number; q?: string; simulate?: "none" | "404" | "500" },
): ApiResult {
  const ms = 40 + ((opts.page * 37 + opts.perPage * 11) % 90);
  const path = opts.endpoint.trim().split("?")[0];
  if (opts.simulate === "500") return { status: 500, ms, body: { status: 500, error: "Internal Server Error" } };
  if (!path) return { status: 400, ms, body: { status: 400, error: "Missing endpoint" } };
  if (opts.simulate === "404" || path !== "/api/articles")
    return { status: 404, ms, body: { status: 404, error: `Not Found: ${path}` } };
  if (!Number.isInteger(opts.perPage) || opts.perPage < 1 || opts.perPage > 50)
    return { status: 400, ms, body: { status: 400, error: "per_page must be between 1 and 50" } };
  const q = opts.q?.trim() ?? "";
  const terms = tokenize(q);
  const filtered = q
    ? records.filter((r) => {
        const words = new Set(tokenize(`${r.title} ${r.body} ${r.tags.join(" ")}`));
        return terms.length > 0 && terms.every((t) => words.has(t));
      })
    : records;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / opts.perPage));
  if (!Number.isInteger(opts.page) || opts.page < 1 || opts.page > totalPages)
    return { status: 400, ms, body: { status: 400, error: `Invalid page ${opts.page}. Valid range: 1-${totalPages}` } };
  const data = filtered.slice((opts.page - 1) * opts.perPage, opts.page * opts.perPage);
  const qs = q ? `&q=${encodeURIComponent(q)}` : "";
  const next = opts.page < totalPages ? `/api/articles?page=${opts.page + 1}&per_page=${opts.perPage}${qs}` : null;
  const body: ApiResponse = { page: opts.page, per_page: opts.perPage, total, total_pages: totalPages, next, data };
  if (q) body.q = q;
  return { status: 200, ms, body };
}

export function isOk(r: ApiResult): r is ApiResult & { body: ApiResponse } {
  return r.status === 200;
}
