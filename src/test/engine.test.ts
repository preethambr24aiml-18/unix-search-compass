import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/lib/data";
import { buildIndex, mockApi, search, tokenize, isOk } from "@/lib/engine";

const idx = buildIndex(ARTICLES);

describe("engine", () => {
  it("drops words shorter than three characters and punctuation", () => {
    expect(tokenize("Hi, a Shell-script!")).toEqual(["shell", "script"]);
  });
  it("page 2 of 5 holds records 6-10", () => {
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page: 2, perPage: 5 });
    expect(isOk(r) && r.body.data.map((a) => a.id)).toEqual([6, 7, 8, 9, 10]);
  });
  it("last page has next null", () => {
    const r = mockApi(ARTICLES, { endpoint: "/api/articles", page: 5, perPage: 5 });
    expect(isOk(r) && r.body.next).toBeNull();
  });
  it("AND search requires every word and ranks by summed frequency", () => {
    const res = search(idx, ARTICLES, "shell script");
    for (const r of res) expect(Object.values(r.matches).every((f) => f > 0)).toBe(true);
    expect(res[0]?.record.id).toBe(2);
    expect(res[0]?.score).toBe(6);
  });
  it("invalid page returns 400", () => {
    expect(mockApi(ARTICLES, { endpoint: "/api/articles", page: 9, perPage: 5 }).status).toBe(400);
  });
});
