import path from "node:path";
import fs from "node:fs";
import type {ExtractedPageData} from "./types.ts";

export function writeJSONReport(pageData: Record<string, ExtractedPageData>, filename = "report.json"): void {
    if(!pageData || Object.keys(pageData).length === 0) {
        console.log("no data to write to JSON");
        return;
    }

    const sorted = Object.values(pageData).sort((a, b) => a.url.localeCompare(b.url));
    const filePath = path.resolve(process.cwd(), filename);
    
    try {
        fs.writeFileSync(filePath, JSON.stringify(sorted, null, 2));
    } catch(err) {
        console.log("Error writing file:", err);
    }

    console.log(`Report written to ${filePath}`);

}