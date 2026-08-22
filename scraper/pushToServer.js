import axios from "axios";

/**
 * Pushes extracted items batch to backend /api/v1/scrape/jobs endpoint
 * @param {string} sourceName 
 * @param {Array} extractedItems 
 */
export const pushScrapeBatch = async (sourceName, extractedItems) => {
  const backendUrl = process.env.BACKEND_API_URL || "http://localhost:5000/api/v1";
  const scraperKey = process.env.SCRAPER_API_KEY || "change_me";

  console.log(`[SCRAPER] Pushing ${extractedItems.length} items to ${backendUrl}/scrape/jobs...`);

  try {
    const response = await axios.post(
      `${backendUrl}/scrape/jobs`,
      {
        source: sourceName,
        items: extractedItems
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-scraper-key": scraperKey
        }
      }
    );

    console.log("[SCRAPER] Batch pushed successfully! Server response:", response.data);
    return response.data;
  } catch (error) {
    console.error("[SCRAPER ERROR] Failed to push scrape batch:", error.response?.data || error.message);
    throw error;
  }
};
