import { argv } from "node:process";
import { crawlSiteAsync } from "./crawl";
import { writeJSONReport } from "./report";

async function main() {
  const args = argv.slice(2);

  // If the number of CLI arguments is less than 3, print an error and process.exit with code 1.
  if (args.length < 3) {
    console.log("not enough arguments provided");
    console.log("usage: npm run start <baseURL> <maxConcurrency> <maxPages>");
    process.exit(1);
  }

  // If the number of CLI arguments is more than 1, print an error and process.exit with code 1.
  if (args.length > 3) {
    console.log("[-] Invalid number of arguments. Please try again!");
    process.exit(1);
  }

  const baseURL = process.argv[2];
  const maxConcurrency = Number(process.argv[3]);
  const maxPages = Number(process.argv[4]);

  if (!Number.isFinite(maxConcurrency) || maxConcurrency <= 0) {
    console.log("invalid maxConcurrency");
    process.exit(1);
  }
  if (!Number.isFinite(maxPages) || maxPages <= 0) {
    console.log("invalid maxPages");
    process.exit(1);
  }

  console.log(
    `starting crawl of: ${baseURL} (concurrency=${maxConcurrency}, maxPages=${maxPages})...`,
  );

  const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);
  writeJSONReport(pages, "report.json");

  console.log("Finished crawling.");
  const firstPage = Object.values(pages)[0];
  if (firstPage) {
    console.log(
      `First page record: ${firstPage["url"]} - ${firstPage["heading"]}`,
    );
  }
}

main();
