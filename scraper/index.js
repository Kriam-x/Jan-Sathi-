import "dotenv/config";
import { exec } from "@swytchcode/runtime";
import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parseExcelFile } from "./parseExcel.js";
import { saveScrapedData, saveCivicCard } from "./pushToServer.js";
import { fetchDataGovDataset } from "./dataGovApi.js";
import { generateCivicActionCard } from "./extractAI.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Core Firecrawl scraper method via Swytchcode kernel.
 * 
 * @param {string} url - Target URL
 * @param {Object} [options={}] - Options (formats, waitFor, etc.)
 * @returns {Promise<Object>}
 */
export async function scrapeUrl(url = "https://example.com", options = {}) {
    // Returns: { data: { markdown: string, html: string, rawHtml: string, metadata: object, links: string[] } }
    const result = await exec("firecrawl.scrape.create1", {
        body: {
            url: url,
            // formats: ["markdown", "links"], // string[] - Formats to return
            // onlyMainContent: true, // boolean - Only return main content
            // waitFor: 1000, // integer - Wait time before scraping
            ...options
        }
    });

    return result;
}

/**
 * Downloads a binary file from a direct URL into scraper/data/downloads.
 * 
 * @param {string} fileUrl - URL to the file
 * @param {string} [customFileName] - Custom file name
 * @returns {Promise<string>} Saved file path
 */
export async function downloadFile(fileUrl, customFileName) {
    const downloadsDir = path.join(__dirname, "data", "downloads");
    if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
    }

    const fileName = customFileName || path.basename(new URL(fileUrl).pathname) || `doc_${Date.now()}`;
    const filePath = path.join(downloadsDir, fileName);

    console.log(`[Downloader] ⬇️ Downloading: ${fileUrl} -> ${filePath}`);
    const response = await axios({
        method: "GET",
        url: fileUrl,
        responseType: "stream"
    });

    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
        writer.on("finish", () => {
            console.log(`[Downloader] ✅ Downloaded successfully: ${fileName}`);
            resolve(filePath);
        });
        writer.on("error", reject);
    });
}

/**
 * =========================================================================
 * 🌟 UNIFIED CIVIC DATA INGESTION ENGINE FOR JAN-SAKSHI
 * =========================================================================
 * Automatically determines the best strategy for any input:
 * 1. Direct File / Local File (.csv/.xlsx/.pdf) -> Downloads & parses rows.
 * 2. Data.gov.in Resource/API -> Fetches live table records via OGD API.
 * 3. Webpage / Online PDF / Civic Portal -> Scrapes with Firecrawl.
 * 
 * In all cases, automatically synthesizes a ready-to-vote Civic Action Card
 * and saves it into scraper/data/cards/.
 * 
 * @param {string} input - Webpage URL, File URL/Path, or Data.gov.in Resource ID
 * @param {Object} [options={}] - Custom options (apiKey, limit, autoDownloadFiles, generateCard)
 * @returns {Promise<Object>} Unified structured result including the Civic Action Card
 */
export async function ingestCivicData(input, options = {}) {
    if (!input || typeof input !== "string") {
        throw new Error("Invalid input: Please provide a valid URL, file path, or Resource ID.");
    }

    const trimmedInput = input.trim();
    const apiKey = options.apiKey || process.env.DATA_GOV_IN_API_KEY;

    console.log(`\n======================================================`);
    console.log(` 🏛️ [Jan-Sakshi Ingest] Processing: ${trimmedInput}`);
    console.log(`======================================================\n`);

    // -------------------------------------------------------------------------
    // STRATEGY 1: Local File Path on Disk (.csv, .xlsx, .xls, .pdf)
    // -------------------------------------------------------------------------
    if (fs.existsSync(trimmedInput) && fs.statSync(trimmedInput).isFile()) {
        console.log(`[Strategy] Local File detected on disk.`);
        const ext = path.extname(trimmedInput).toLowerCase();
        let parsedRows = null;
        let fileContent = {};

        if (ext === ".csv" || ext === ".xlsx" || ext === ".xls") {
            const parsed = parseExcelFile(trimmedInput);
            parsedRows = parsed.rows;
            fileContent = parsed;
        } else {
            fileContent = { fileName: path.basename(trimmedInput), path: trimmedInput };
        }

        const civicCard = generateCivicActionCard({
            type: "direct_file",
            rawData: fileContent,
            title: path.basename(trimmedInput, ext).replace(/_/g, " "),
            sourceUrl: trimmedInput
        });

        saveCivicCard(civicCard);

        return {
            type: "direct_file",
            sourceUrl: trimmedInput,
            savedFilePath: trimmedInput,
            extension: ext,
            totalRows: parsedRows ? parsedRows.length : null,
            data: parsedRows || fileContent,
            card: civicCard
        };
    }

    // -------------------------------------------------------------------------
    // STRATEGY 2: Direct Remote Document/Spreadsheet URL (.csv, .xlsx, .xls, .pdf)
    // -------------------------------------------------------------------------
    if (trimmedInput.match(/\.(csv|xlsx|xls|pdf|docx|json)($|\?)/i)) {
        console.log(`[Strategy] Direct Remote Document/Spreadsheet URL detected.`);
        const savedFilePath = await downloadFile(trimmedInput);
        const ext = path.extname(savedFilePath).toLowerCase();

        let parsedRows = null;
        let fileContent = { fileName: path.basename(savedFilePath), path: savedFilePath };

        if (ext === ".csv" || ext === ".xlsx" || ext === ".xls") {
            const parsed = parseExcelFile(savedFilePath);
            parsedRows = parsed.rows;
            fileContent = parsed;
            saveScrapedData(`${path.basename(savedFilePath, ext)}_rows`, parsed);
        }

        const civicCard = generateCivicActionCard({
            type: "direct_file",
            rawData: fileContent,
            title: path.basename(savedFilePath, ext).replace(/_/g, " "),
            sourceUrl: trimmedInput
        });

        saveCivicCard(civicCard);

        return {
            type: "direct_file",
            sourceUrl: trimmedInput,
            savedFilePath,
            extension: ext,
            totalRows: parsedRows ? parsedRows.length : null,
            data: parsedRows || fileContent,
            card: civicCard
        };
    }

    // -------------------------------------------------------------------------
    // STRATEGY 3: Data.gov.in Resource (URL or Resource ID)
    // -------------------------------------------------------------------------
    let effectiveApiKey = apiKey;
    if (trimmedInput.includes("api-key=") || trimmedInput.includes("api_key=")) {
        try {
            const parsedUrl = new URL(trimmedInput);
            effectiveApiKey = parsedUrl.searchParams.get("api-key") || parsedUrl.searchParams.get("api_key") || effectiveApiKey;
        } catch (e) {
            const keyMatch = trimmedInput.match(/api[-_]key=([a-zA-Z0-9]+)/);
            if (keyMatch) effectiveApiKey = keyMatch[1];
        }
    }

    const isDataGov = trimmedInput.includes("data.gov.in/resource/") || 
                      trimmedInput.includes("/resource/") ||
                      trimmedInput.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);

    if (isDataGov && effectiveApiKey && effectiveApiKey !== "your_datagovin_api_key_here") {
        console.log(`[Strategy] Data.gov.in Resource detected with active API Key -> Querying OGD REST API.`);
        
        let resourceId = trimmedInput;
        const uuidMatch = trimmedInput.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
        if (uuidMatch) {
            resourceId = uuidMatch[0];
        } else if (trimmedInput.includes("data.gov.in/resource/")) {
            const urlObj = new URL(trimmedInput);
            const pathParts = urlObj.pathname.split("/").filter(Boolean);
            resourceId = pathParts[pathParts.length - 1];
        }

        try {
            const apiResult = await fetchDataGovDataset({
                resourceId,
                apiKey: effectiveApiKey,
                limit: options.limit || 100,
                offset: options.offset || 0,
                filters: options.filters || {}
            });

            const civicCard = generateCivicActionCard({
                type: "datagov_api",
                rawData: apiResult,
                title: apiResult.title || `Data.gov.in Resource (${resourceId.slice(0, 8)})`,
                sourceUrl: `https://api.data.gov.in/resource/${resourceId}`
            });

            saveCivicCard(civicCard);

            return {
                type: "datagov_api",
                resourceId,
                totalRecords: apiResult.total,
                columns: apiResult.field,
                records: apiResult.records,
                card: civicCard
            };
        } catch (apiErr) {
            console.warn(`[Data.gov.in API] ⚠️ API request failed (${apiErr.message}). Gracefully falling back to Firecrawl web extraction...`);
        }
    }

    // -------------------------------------------------------------------------
    // STRATEGY 4: Webpage / Online PDF / Civic Portal -> Scraping with Firecrawl
    // -------------------------------------------------------------------------
    console.log(`[Strategy] Webpage / Online Document detected -> Scraping via Firecrawl.`);
    const scrapeResponse = await scrapeUrl(trimmedInput, {
        formats: ["markdown", "links"],
        ...options.firecrawlOptions
    });

    const data = scrapeResponse.data?.data || {};
    const markdown = data.markdown || "";
    const metadata = data.metadata || {};
    const links = data.links || [];

    // Filter document links
    const docLinks = links.filter(l => {
        const lower = l.toLowerCase();
        return lower.endsWith(".pdf") || 
               lower.endsWith(".csv") || 
               lower.endsWith(".xlsx") || 
               lower.endsWith(".xls") || 
               lower.endsWith(".docx");
    });

    const downloadedFiles = [];
    if (options.autoDownloadFiles && docLinks.length > 0) {
        console.log(`[Auto-Download] Found ${docLinks.length} document files. Downloading...`);
        for (const docUrl of docLinks) {
            try {
                const saved = await downloadFile(docUrl);
                downloadedFiles.push(saved);
            } catch (err) {
                console.warn(`[Auto-Download] ⚠️ Failed for ${docUrl}:`, err.message);
            }
        }
    }

    const slug = trimmedInput.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9]/g, "_").slice(0, 50);
    const resultObj = {
        type: "webpage_scrape",
        sourceUrl: trimmedInput,
        title: metadata.title || "Untitled Civic Page",
        metadata,
        markdown,
        extractedDocumentLinks: docLinks,
        downloadedFiles
    };

    saveScrapedData(`${slug}_ingest`, resultObj);

    const civicCard = generateCivicActionCard({
        type: "webpage_scrape",
        rawData: resultObj,
        title: metadata.title || "Civic Announcement / Circular",
        sourceUrl: trimmedInput
    });

    saveCivicCard(civicCard);
    resultObj.card = civicCard;

    return resultObj;
}

export default {
    scrapeUrl,
    downloadFile,
    ingestCivicData
};
