# Unix Search Compass

Build a fully interactive, professional web application called **Unix API Explorer – Pagination & Search Engine**.



This is a college-level Unix System Programming project prototype for the subject BCS515C. It demonstrates API pagination, data collection, inverted indexing, keyword search, ranking and server-side search.



IMPORTANT: Do not create a static landing page or a simple dashboard mockup. Build a fully functional interactive application where every major button, search field, pagination control, tab and action works.



TECHNOLOGY:

- React + TypeScript.

- Tailwind CSS.

- shadcn/ui components.

- Lucide icons.

- Use local sample JSON data and browser storage where appropriate.

- No paid API keys or external paid services.

- Make it work immediately without requiring backend configuration.



DESIGN:

Create a premium developer-tool dashboard with a modern dark navy interface, subtle blue and cyan highlights, clean typography, professional cards, responsive layouts, charts and a terminal-style output panel.



SIDEBAR:

1. Overview

2. API Explorer

3. Pagination Manager

4. Dataset

5. Search Engine

6. Inverted Index

7. Server-side Search

8. Execution Logs

9. Project Information



1. OVERVIEW DASHBOARD



Display:

- Total records.

- Total pages fetched.

- Records per page.

- Number of unique indexed terms.

- Total index postings.

- Number of searches performed.



Add a visual workflow:

REST API → Pagination → JSON Collection → Data Merging → Inverted Index → Ranked Search Results.



Include a recent activity log and a small analytics chart.



2. API EXPLORER



Create an API request interface.



Endpoint:

GET /api/articles



Parameters:

- page (default 1)

- per_page (default 5, maximum 50)

- q (optional search term)



Provide:

- Endpoint input.

- HTTP GET method indicator.

- Page number input.

- Per-page selector.

- Search query input.

- Send Request button.



When Send Request is clicked, display a realistic JSON response containing:

page, per_page, total, total_pages, next and data.



Show HTTP status code 200 for successful requests.



Also implement error states such as invalid page, missing endpoint and simulated HTTP 404 or 500.



3. PAGINATION MANAGER



Create a fully working pagination demonstration.



Use 25 sample Unix-related articles.



Each record must contain:

id, title, tags and body.



Default per_page = 5.



Implement page-number pagination:

- Page 1 contains records 1–5.

- Page 2 contains records 6–10.

- Page 3 contains records 11–15.

- Page 4 contains records 16–20.

- Page 5 contains records 21–25.



Create buttons:

- Start Fetch

- Fetch Next Page

- Fetch All Pages

- Reset



When Fetch All Pages is clicked:

- Process each page sequentially.

- Show progress.

- Display which page is being fetched.

- Show records fetched per page.

- Update the total record count.

- Stop when next becomes null.

- Merge all records into a single dataset.



Show a terminal-like execution output, for example:



Fetching page 1/5 (5 records)

Fetching page 2/5 (5 records)

Fetching page 3/5 (5 records)

Fetching page 4/5 (5 records)

Fetching page 5/5 (5 records)

All pages fetched successfully.

Total records merged: 25



Make per_page configurable.



4. DATASET



Display all 25 articles in a searchable table.



Columns:

- ID

- Title

- Tags

- Description



Features:

- Search records.

- Filter by tag.

- Sort by ID.

- View full article details.

- Display total record count.

- Show pagination.



5. SEARCH ENGINE



Implement a genuine local keyword search algorithm using JavaScript.



Create an inverted index based on article titles and bodies.



Indexing process:

- Convert text to lowercase.

- Replace punctuation with spaces.

- Split text into words.

- Ignore words shorter than three characters.

- Count term frequency for each article.

- Generate postings in the format: word, record_id, frequency.



Search functionality:



Single-word search:

Example: backup



Multi-word search:

Example: shell script



Use AND search semantics: a record must contain every query word to appear in the results.



Ranking:

Calculate score by adding the frequency of all query words in the record.



Display results in descending score order.



Each result must show:

- Article ID.

- Article title.

- Matching keywords.

- Relevance score.

- Short description.



Highlight matching keywords in the results.



Also support:

- No-result message.

- Empty-query validation.

- Search history.

- Search result count.



6. INVERTED INDEX



Display the actual generated inverted index in a table.



Columns:

- Word

- Record ID

- Frequency



Add a search field to find an indexed word.



Show statistics:

- Unique terms.

- Total postings.

- Most frequently occurring words.



7. SERVER-SIDE SEARCH



Simulate the REST API's server-side search using the q parameter.



Example:

Search term: api

Per page: 3



Display only matching records and paginate those results.



Show:

- Total matching records.

- Current page.

- Total pages.

- Next page.

- Raw JSON response.



The client must follow the next field until it becomes null.



8. EXECUTION LOGS



Create a terminal-style panel displaying simulated Unix execution commands:



python3 mock_api.py 8080

./fetch_pages.sh 5

./build_index.sh

./search.sh backup

./search.sh shell script

./api_search.sh api 3



Display realistic output corresponding to the application actions.



Clearly label these as simulated Bash command demonstrations, not actual shell execution.



9. PROJECT INFORMATION



Explain the Unix tools used:

- curl – HTTP requests.

- jq – JSON processing.

- awk – filtering and ranking.

- sort – sorting terms.

- uniq – counting duplicate words.

- Bash loops – page traversal.



Explain pagination, inverted indexing, AND search and relevance scoring in simple language.



FUNCTIONAL REQUIREMENTS:

- Every button must work.

- All pagination must update the actual records.

- Search must use the actual generated index.

- Ranking must be calculated dynamically.

- Dataset merging must work.

- JSON responses must reflect the selected page and query.

- All dashboard statistics must update dynamically.

- Provide proper loading, success, empty and error states.

- No dead buttons or decorative-only controls.

- Do not hardcode search results separately from the dataset.



Use realistic sample Unix articles and make the application immediately usable.



The final result must look like a polished software engineering project suitable for a university IA2 demonstration.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://unix-search-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5b023c3c-0fc9-49da-a512-44ce1c384f35).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
