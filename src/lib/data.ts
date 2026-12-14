export type Article = { id: number; title: string; tags: string[]; body: string };

const raw: [string, string[], string][] = [
  ["Introduction to the Unix Shell", ["shell", "basics"], "The shell is a command interpreter. A shell script automates tasks by running shell commands in sequence."],
  ["Writing Your First Shell Script", ["shell", "scripting"], "A shell script starts with a shebang line. Make the shell script executable with chmod and run it from the terminal."],
  ["Automated Backup with tar and cron", ["backup", "cron"], "Create a nightly backup using tar. Schedule the backup with cron so every backup runs automatically at midnight."],
  ["Incremental Backup Using rsync", ["backup", "rsync"], "rsync copies only changed files, making incremental backup fast. Combine rsync with a shell script for remote backup."],
  ["Understanding File Permissions", ["permissions", "security"], "Unix file permissions control read, write and execute access for user, group and others using chmod and chown."],
  ["Process Management with ps and kill", ["process", "signals"], "Use ps to list every process and kill to send signals. A process can trap signals to clean up before exit."],
  ["Fork and Exec System Calls", ["process", "syscalls"], "The fork system call creates a child process. The exec family replaces the process image with a new program."],
  ["Pipes and Inter-Process Communication", ["ipc", "pipes"], "A pipe connects the output of one process to the input of another. Named pipes allow unrelated processes to communicate."],
  ["Signals in Unix System Programming", ["signals", "syscalls"], "Signals notify a process of events. Install handlers with sigaction and block signals with sigprocmask."],
  ["Consuming a REST API with curl", ["api", "curl"], "curl sends HTTP requests to a REST API. Use curl with headers and query parameters to fetch JSON from an api endpoint."],
  ["Parsing JSON with jq", ["json", "jq"], "jq filters and transforms JSON. Extract fields from an api response and iterate over arrays with jq."],
  ["API Pagination Explained", ["api", "pagination"], "An api returns large collections in pages. Pagination uses page and per_page parameters and a next link to the following page."],
  ["Text Processing with awk", ["awk", "text"], "awk processes text line by line. Use awk fields to filter records, sum columns and compute a ranking score."],
  ["Sorting and Counting with sort and uniq", ["sort", "uniq"], "sort orders lines and uniq removes duplicate lines. Use sort with uniq -c to count word frequency in text."],
  ["Regular Expressions with grep", ["grep", "text"], "grep searches text using regular expressions. Combine grep with pipes to search log files quickly."],
  ["Building an Inverted Index in Bash", ["index", "search"], "An inverted index maps each word to the records containing it. Build the index with tr, sort and uniq in a shell script."],
  ["Keyword Search and Ranking", ["search", "ranking"], "Keyword search looks up each word in the index. Ranking adds term frequency so the best match appears first in search results."],
  ["Server-side Search with Query Parameters", ["api", "search"], "A server-side search api accepts a q parameter. The api filters records on the server and paginates the search results."],
  ["File Descriptors and I/O Redirection", ["io", "shell"], "Every process has file descriptors for stdin, stdout and stderr. The shell redirects output to files with > and 2>."],
  ["Environment Variables and the Shell", ["shell", "environment"], "Environment variables configure programs. Export a variable in the shell so child processes inherit it."],
  ["Bash Loops for Page Traversal", ["bash", "pagination"], "A while loop in bash follows the next page until it is null. Each page of the api is fetched with curl inside the loop."],
  ["Log Rotation and Backup of Logs", ["logs", "backup"], "logrotate compresses old logs. Keep a backup of rotated logs and remove old backup archives with find."],
  ["Threads and POSIX pthreads", ["threads", "syscalls"], "POSIX threads run concurrently within a process. Use mutexes to protect shared data between threads."],
  ["Sockets and Network Programming", ["network", "sockets"], "Sockets let processes communicate over a network. A server binds, listens and accepts client connections on a port."],
  ["Mock REST API Server in Python", ["api", "python"], "A small python server simulates a REST api on port 8080. It returns JSON pages and supports the q search parameter."],
];

export const ARTICLES: Article[] = raw.map(([title, tags, body], i) => ({ id: i + 1, title, tags, body }));
export const ALL_TAGS = Array.from(new Set(ARTICLES.flatMap((a) => a.tags))).sort();
