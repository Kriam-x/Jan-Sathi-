import dotenv from "dotenv";
import { fetchRawSourceItems } from "./sources/exampleSource.js";
import { extractItemData } from "./extractAI.js";
import { pushScrapeBatch } from "./pushToServer.js";

dotenv.config();

const runScraper = async () => {
  console.log("=== Starting Civic Tracker Scraper Service ===");

  try {
    const rawItems = await fetchRawSourceItems();
    console.log(`[SCRAPER] Retrieved ${rawItems.length} raw items from source fixture.`);

    const extractedItems = rawItems.map((raw) => extractItemData(raw));
    console.log(`[SCRAPER] Extracted and parsed ${extractedItems.length} items.`);

    const result = await pushScrapeBatch("exampleSourceFixture", extractedItems);
    console.log("=== Scraper Pipeline Completed Successfully ===");
    return result;
  } catch (error) {
    console.error("=== Scraper Pipeline Failed ===", error.message);
    process.exit(1);
  }
};

runScraper();
