import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ARTICLES, type Article } from "./data";
import { buildIndex, postings, type Index, type Posting } from "./engine";

export type LogEntry = { cmd: string; lines: string[]; time: string };
export type Activity = { time: string; text: string; kind: "api" | "fetch" | "search" | "index" | "error" };
export type FetchedPage = { page: number; count: number; ids: number[] };

type Store = {
  perPage: number;
  setPerPage: (n: number) => void;
  fetched: FetchedPage[];
  setFetched: (f: FetchedPage[]) => void;
  merged: Article[];
  setMerged: (a: Article[]) => void;
  indexSource: Article[];
  index: Index;
  postingList: Posting[];
  logs: LogEntry[];
  addLog: (cmd: string, lines: string[]) => void;
  clearLogs: () => void;
  activity: Activity[];
  addActivity: (text: string, kind: Activity["kind"]) => void;
  searches: number;
  history: string[];
  recordSearch: (q: string) => void;
  clearHistory: () => void;
  apiCalls: number;
  countApiCall: () => void;
};

const Ctx = createContext<Store | null>(null);
const now = () => new Date().toLocaleTimeString([], { hour12: false });
const KEY = "unix-api-explorer-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [perPage, setPerPage] = useState(5);
  const [fetched, setFetched] = useState<FetchedPage[]>([]);
  const [merged, setMerged] = useState<Article[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [searches, setSearches] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [apiCalls, setApiCalls] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      if (Array.isArray(s.history)) setHistory(s.history);
      if (typeof s.searches === "number") setSearches(s.searches);
      if (Array.isArray(s.activity)) setActivity(s.activity);
      if (typeof s.apiCalls === "number") setApiCalls(s.apiCalls);
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ history, searches, activity, apiCalls }));
  }, [loaded, history, searches, activity, apiCalls]);

  const indexSource = merged.length > 0 ? merged : ARTICLES;
  const index = useMemo(() => buildIndex(indexSource), [indexSource]);
  const postingList = useMemo(() => postings(index), [index]);

  const addLog = useCallback((cmd: string, lines: string[]) => {
    setLogs((l) => [...l, { cmd, lines, time: now() }]);
  }, []);
  const addActivity = useCallback((text: string, kind: Activity["kind"]) => {
    setActivity((a) => [{ time: now(), text, kind }, ...a].slice(0, 30));
  }, []);
  const recordSearch = useCallback((q: string) => {
    setSearches((n) => n + 1);
    setHistory((h) => [q, ...h.filter((x) => x !== q)].slice(0, 10));
  }, []);

  const value: Store = {
    perPage, setPerPage, fetched, setFetched, merged, setMerged, indexSource, index, postingList,
    logs, addLog, clearLogs: () => setLogs([]), activity, addActivity, searches, history, recordSearch,
    clearHistory: () => setHistory([]), apiCalls, countApiCall: () => setApiCalls((n) => n + 1),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

export function pageHead(title: string, description: string) {
  const t = `${title} · Unix API Explorer`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
