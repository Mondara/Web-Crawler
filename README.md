# Web Crawler TS

A TypeScript web crawler that discovers pages on the same host, extracts useful page data, and writes the results to a JSON report.

The crawler uses configurable concurrency and a maximum page limit. For each HTML page it records:

- The page URL
- The first `h1` or `h2` heading
- The first paragraph, preferring a paragraph directly inside `<main>`
- Outgoing links
- Image URLs

## Requirements

- Node.js 18 or newer
- npm

The crawler relies on the built-in `fetch` API available in modern Node.js versions.

## Installation

```bash
npm install
```

## Usage

Start a crawl with a base URL, maximum concurrency, and maximum number of pages:

```bash
npm run start -- https://example.com 5 100
```

Arguments:

| Argument | Description |
| --- | --- |
| `baseURL` | The starting URL for the crawl |
| `maxConcurrency` | Maximum number of page requests running at once |
| `maxPages` | Maximum number of pages to visit |

Only URLs with the same hostname as the base URL are crawled. The crawler accepts HTML responses and skips failed requests or non-HTML responses.

## Output

After a successful crawl, the project creates `report.json` in the current working directory. Records are sorted by URL and have this shape:

```json
[
  {
    "url": "https://example.com/",
    "heading": "Example Domain",
    "first_paragraph": "This domain is for use in illustrative examples...",
    "outgoing_links": ["https://example.com/about"],
    "image_urls": ["https://example.com/logo.png"]
  }
]
```

## Tests

Run the test suite with:

```bash
npm test
```

The tests cover URL normalization, HTML heading and paragraph extraction, link and image discovery, and combined page-data extraction.

## Project structure

```text
src/
├── crawl.ts       # Crawling, HTML parsing, extraction, and URL normalization
├── crawl.test.ts  # Extraction and normalization tests
├── index.ts       # CLI entry point and argument validation
├── report.ts      # JSON report generation
└── types.ts       # Shared extracted-page data types
```
