import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/kit";
import { pageHead } from "@/lib/store";

export const Route = createFileRoute("/about")({
  head: () => pageHead("Project Information", "Unix tools and concepts behind the BCS515C pagination & search project."),
  component: About,
});

const tools = [
  ["curl", "Sends HTTP GET requests to the REST API and downloads each JSON page.", `curl -s "localhost:8080/api/articles?page=1&per_page=5"`],
  ["jq", "Parses JSON: reads next, total_pages and extracts the data array.", `jq -r '.next // empty'`],
  ["awk", "Filters tokens shorter than 3 characters and sums frequencies to rank results.", `awk '{s[$2]+=$3} END{for(i in s) print s[i], i}'`],
  ["sort", "Orders words alphabetically before counting, and orders results by score.", "sort -k1,1nr"],
  ["uniq", "Counts repeated words to produce term frequency.", "sort | uniq -c"],
  ["Bash loops", "A while loop keeps fetching pages until next becomes null.", `while [ -n "$next" ]; do ...; done`],
];
const concepts = [
  ["Pagination", "Instead of sending all records at once, the API splits them into pages. The client asks for page 1, reads the next link, and keeps asking until next is null. With 25 articles and per_page = 5, that is 5 requests."],
  ["Inverted index", "Like the index at the back of a book: for each word we store which articles contain it and how many times. Looking up a word becomes instant instead of scanning every article."],
  ["AND search", "For a query like “shell script”, an article appears only if it contains every query word. We intersect the lists of articles for each word."],
  ["Relevance scoring", "Each matching article's score is the sum of how often each query word appears in it. Results are sorted from highest score to lowest."],
  ["Server-side search", "The q parameter asks the server to filter first, so only matching records are paginated and sent over the network."],
];

function About() {
  return (
    <>
      <PageHeader title="Project Information" desc="BCS515C · Unix System Programming — IA2 project prototype" icon={Info} />
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Unix tools used</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map(([n, d, c]) => (
          <Card key={n} className="p-5">
            <div className="font-mono text-lg font-semibold text-accent-cyan">{n}</div>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            <code className="mt-3 block truncate rounded bg-terminal px-2 py-1.5 font-mono text-xs">{c}</code>
          </Card>
        ))}
      </div>
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Concepts in simple language</h2>
      <div className="space-y-3">
        {concepts.map(([n, d]) => (
          <Card key={n} className="p-5"><h3 className="font-semibold">{n}</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p></Card>
        ))}
      </div>
    </>
  );
}
