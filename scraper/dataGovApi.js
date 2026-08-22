import "dotenv/config";
import axios from "axios";
import { saveScrapedData } from "./pushToServer.js";

/**
 * Fetches structured data directly from the official Data.gov.in OGD API.
 * 
 * @param {Object} params
 * @param {string} params.resourceId - The dataset Resource ID (UUID or slug)
 * @param {string} params.apiKey - Your free Data.gov.in API key
 * @param {number} [params.limit=100] - Number of records to return (max 1000 per request)
 * @param {number} [params.offset=0] - Offset for pagination
 * @param {Object} [params.filters] - Optional field filters (e.g. { "state": "Maharashtra" })
 * @returns {Promise<Object>} The API response with field metadata and data records
 */
export async function fetchDataGovDataset({
    resourceId,
    apiKey = process.env.DATA_GOV_IN_API_KEY,
    limit = 100,
    offset = 0,
    filters = {}
}) {
    if (!resourceId) {
        throw new Error("resourceId is required (e.g. from the data.gov.in API tab).");
    }
    if (!apiKey) {
        throw new Error("apiKey is required. Get a free API key at data.gov.in -> My Profile -> API Access Management.");
    }

    let cleanResourceId = resourceId.trim()
        .replace(/^https?:\/\/[^\/]+\/resource\//i, "")
        .replace(/^\/?resource\//i, "")
        .replace(/^\//, "");

    const baseUrl = `https://api.data.gov.in/resource/${cleanResourceId}`;

    const queryParams = {
        "api-key": apiKey,
        format: "json",
        limit,
        offset,
        ...filters
    };

    console.log(`[Data.gov.in API] Fetching resource: ${resourceId} (limit: ${limit}, offset: ${offset})...`);

    const response = await axios.get(baseUrl, { params: queryParams });
    const data = response.data;

    console.log(`[Data.gov.in API] ✅ Successfully received ${data.records?.length || 0} records out of ${data.total || 0} total.`);

    // Save locally for inspection/caching
    saveScrapedData(`${resourceId}_api_data`, data);

    return data;
}

// Runnable from terminal: `node scraper/dataGovApi.js <resource_id> <api_key>`
if (import.meta.url === `file://${process.argv[1]}`) {
    const resourceId = process.argv[2];
    const apiKey = process.argv[3] || process.env.DATA_GOV_IN_API_KEY;

    if (!resourceId || !apiKey) {
        console.log("\nUsage: node scraper/dataGovApi.js <RESOURCE_ID> <API_KEY>");
        console.log("Example: node scraper/dataGovApi.js 9ef84268-d588-465a-a308-a864a43d0070 579b464db66ec23bdd000001...\n");
        process.exit(0);
    }

    fetchDataGovDataset({ resourceId, apiKey, limit: 10 })
        .then(result => {
            console.log("\n=== Field Schema ===");
            console.log(result.field);
            console.log("\n=== First 2 Records Sample ===");
            console.log(JSON.stringify(result.records?.slice(0, 2), null, 2));
        })
        .catch(err => {
            console.error("❌ API Request failed:", err.response?.data || err.message);
        });
}

export default fetchDataGovDataset;
