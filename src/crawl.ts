import { JSDOM } from "jsdom";
import { ExtractedPageData } from "./types";
import pLimit from "p-limit";

export function normalizeURL(url: string): string {
  if (!url) return "";

  const urlObj = new URL(url);

  let pathname = urlObj.pathname;
  if (urlObj.pathname.endsWith("/") && urlObj.pathname.length > 1) {
    pathname = urlObj.pathname.slice(0, -1);
  }

  urlObj.searchParams.sort();
  const search = urlObj.searchParams.toString();
  const queryString = search ? `?${search}` : "";

  return `${urlObj.hostname}${pathname}${queryString}`;
}

export function getHeadingFromHTML(html: string) {
  const { document } = new JSDOM(html).window;

  const heading = document.querySelector("h1") || document.querySelector("h2");
  return heading ? heading.textContent || "" : "";
}

export function getFirstParagraphFromHTML(html: string) {
  const { document } = new JSDOM(html).window;
  const paragraph =
    document.querySelector("main > p") || document.querySelector("p");
  return paragraph ? paragraph.textContent || "" : "";
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
  const urls: string[] = [];

  try {
    const { document } = new JSDOM(html).window;
    const links = document.querySelectorAll("a");

    links.forEach((link) => {
      const href = link.getAttribute("href");
      if (href) {
        try {
          const url = new URL(href, baseURL);
          urls.push(url.href);
        } catch (err) {
          console.error(`Invalid URL: ${href} - ${err}`);
        }
      }
    });
  } catch (err) {
    console.error(`Error parsing HTML: ${err}`);
  }

  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string) {
  const imageUrls: string[] = [];

  try {
    const { document } = new JSDOM(html).window;
    const images = document.querySelectorAll("img");

    images.forEach((image) => {
      const src = image.getAttribute("src");
      if (src) {
        try {
          const url = new URL(src, baseURL);
          imageUrls.push(url.href);
        } catch (err) {
          console.error(`Invalid Image URL: ${src} - ${err}`);
        }
      }
    });
  } catch (err) {
    console.error(`Error parsing HTML for images: ${err}`);
  }

  return imageUrls;
}

export function extractPageData(
  html: string,
  pageURL: string,
): ExtractedPageData {
  const heading = getHeadingFromHTML(html);
  const firstParagraph = getFirstParagraphFromHTML(html);
  const links = getURLsFromHTML(html, pageURL);
  const images = getImagesFromHTML(html, pageURL);

  return {
    url: pageURL,
    heading,
    first_paragraph: firstParagraph,
    outgoing_links: links,
    image_urls: images,
  };
}

export async function getHTML(url: string) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "BootCrawler/1.0" },
    });

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType?.includes("text/html")) {
      throw new Error(`Expected HTML but received: ${contentType}`);
    }

    return response.text();;

  } catch (e) {
    if (e instanceof Error) {
      console.log(`[-] Error, ${e.message},`, e);
    } else {
      console.log(`[-] Request Failed!`, e);
    }
  }

  return "";
}

export async function crawlPage(
  baseURL: string,
  currentURL: string = baseURL,
  pages: Record<string, number> = {},
) {

  const baseURLObj = new URL(baseURL);
  const currentURLObj = new URL(currentURL);

  // If currentURL is not on same domain as baseURL
  if (baseURLObj.hostname !== currentURLObj.hostname) {
    return pages;
  }

  const normalizedURL = normalizeURL(currentURL);

  if (pages[normalizedURL] > 0) {
    console.log(`${normalizedURL} URL already searched. `);
    pages[normalizedURL]++;
    return pages;
  }

  pages[normalizedURL] = 1;

  console.log(`Crawling ${normalizedURL}.`);

  let html = "";
  try {
    html = await getHTML(currentURL);
  } catch (error) {
    console.log(`${(error as Error).message}`);
    return pages;
  }

  const nextURLs = getURLsFromHTML(html, currentURL);
  for (const nextURL of nextURLs) {
    pages = await crawlPage(baseURL, nextURL, pages);
  }

  return pages;
}



class ConcurrentCrawler {
  private baseURL: string;
  private pages: Record<string, ExtractedPageData>;
  private limit: <T>(fn: () => Promise<T>) => Promise<T>;

  private maxPages: number = 100;
  private shouldStop = false;
  private allTasks = new Set<Promise<void>>();
  private visited = new Set<string>();

  constructor(baseURL: string, maxConcurrency: number = 5, maxPages: number) {
    this.baseURL = baseURL;
    this.pages = {};
    this.limit = pLimit(maxConcurrency);

    this.maxPages = Math.max(1, maxPages);
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) return false;

    if (this.visited.has(normalizedURL)) return false;

    if (this.visited.size > this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      return false;
    }

    this.visited.add(normalizedURL);
    return true;
  }

  private async getHTML(url: string): Promise<string> {
    return await this.limit(async () => {
      let res: Response;
      try {
        res = await fetch(url, {
          headers: { "User-Agent": "BootCrawler/1.0" },
        });
      } catch (e) {
        throw new Error(`Got Network error: ${(e as Error).message}`);
      }

      if (!res?.ok) {
        throw new Error(`Got HTTP error: ${res.status} ${res.statusText}`);
      }

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType?.includes("text/html")) {
        throw new Error(`Expected HTML but received: ${contentType}`);
      }

      return res.text();
    });
  }

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) return;

    const baseURLObj = new URL(this.baseURL);
    const currentURLObj = new URL(currentURL);

    // If currentURL is not on same domain as baseURL
    if (baseURLObj.hostname !== currentURLObj.hostname) {
      return;
    }

    const normalizedURL = normalizeURL(currentURL);
    if (!this.addPageVisit(normalizedURL)) {
      return;
    }

    console.log(`Crawling ${normalizedURL}.`);

    let html = "";
    try {
      html = await this.getHTML(currentURL);
    } catch (error) {
      console.log(`${(error as Error).message}`);
      return;
    }

    if (this.shouldStop) return;

    const data = extractPageData(html, currentURL);
    this.pages[normalizedURL] = data;

    const crawlPromises: Promise<void>[] = [];
    for (const url of data.outgoing_links) {
      if (this.shouldStop) return;

      const task = this.crawlPage(url);
      this.allTasks.add(task);
      task.finally(() => this.allTasks.delete(task));
    
      crawlPromises.push(task);
    }

    await Promise.all(crawlPromises);
  }

  async crawl(baseURL: string): Promise<Record<string, ExtractedPageData>> {
    const rootTask = this.crawlPage(baseURL);
    this.allTasks.add(rootTask);
    try {
      await rootTask;
    } finally {
      this.allTasks.delete(rootTask);
    }

    await Promise.allSettled(Array.from(this.allTasks));
    return this.pages;
  }
}

export async function crawlSiteAsync(
  baseURL: string,
  maxConcurrency: number = 5,
  maxPages: number = 100,
) {
  console.log("maxConcurreycny", maxConcurrency);
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  return await crawler.crawl(baseURL);
}
