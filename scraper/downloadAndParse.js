import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { scrapeUrl } from "./index.js";
import { parseExcelFile } from "./parseExcel.js";
import { saveScrapedData } from "./pushToServer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Downloads a binary file from a direct URL and saves it locally.
 * 
 * @param {string} fileUrl - Direct URL of the file (CSV, XLSX, PDF)
 * @param {string} [customFileName] - Optional file name to save as
 * @returns {Promise<string>} Saved file path
 */
export async function downloadFile(fileUrl, customFileName) {
    const downloadsDir = path.join(__dirname, "data", "downloads");
    if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
    }

    const fileName = customFileName || path.basename(new URL(fileUrl).pathname) || "downloaded_document";
    const filePath = path.join(downloadsDir, fileName);

    console.log(`[Downloader] Downloading: ${fileUrl} -> ${filePath}`);
    const response = await axios({
        method: "GET",
        url: fileUrl,
        responseType: "stream"
    });

    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
        writer.on("finish", () => {
            console.log(`[Downloader] ✅ Successfully downloaded: ${fileName}`);
            resolve(filePath);
        });
        writer.on("error", reject);
    });
}

/**
 * Scrapes a webpage, finds all linked documents (.pdf, .csv, .xlsx), downloads them, and parses spreadsheets.
 * 
 * @param {string} pageUrl - Target webpage URL
 * @returns {Promise<Object>} Scraping and document processing results
 */
export async function scrapeAndIngestDocuments(pageUrl) {
    console.log(`\n======================================================`);
    console.log(`[Pipeline] Ingesting: ${pageUrl}`);
    console.log(`======================================================\n`);

    // 1. Scrape the page with Firecrawl
    const scrapeResult = await scrapeUrl(pageUrl, {
        formats: ["markdown", "links"]
    });

    const data = scrapeResult.data?.data || {};
    const markdown = data.markdown || "";
    const metadata = data.metadata || {};
    const links = data.links || [];

    // 2. Filter document links
    const docLinks = links.filter(link => {
        const lower = link.toLowerCase();
        return lower.endsWith(".csv") || 
               lower.endsWith(".xlsx") || 
               lower.endsWith(".xls") || 
               lower.endsWith(".pdf") ||
               lower.includes("download.php?file=");
    });

    console.log(`[Pipeline] Page Title: ${metadata.title || "N/A"}`);
    console.log(`[Pipeline] Found ${links.length} total links, ${docLinks.length} document links.`);

    const downloadedFiles = [];
    const parsedSpreadsheets = [];

    // 3. Download and parse any found files
    for (const docUrl of docLinks) {
        try {
            const savedPath = await downloadFile(docUrl);
            downloadedFiles.push(savedPath);

            const ext = path.extname(savedPath).toLowerCase();
            if (ext === ".csv" || ext === ".xlsx" || ext === ".xls") {
                const parsed = parseExcelFile(savedPath);
                parsedSpreadsheets.push(parsed);
            }
        } catch (err) {
            console.warn(`[Pipeline] ⚠️ Could not download ${docUrl}:`, err.message);
        }
    }

    return {
        pageUrl,
        title: metadata.title,
        markdownPreview: markdown.slice(0, 500),
        foundDocumentUrls: docLinks,
        downloadedFilePaths: downloadedFiles,
        parsedSpreadsheets
    };
}

// Runnable from terminal: `node scraper/downloadAndParse.js <pageUrl-or-fileUrl>`
if (import.meta.url === `file://${process.argv[1]}`) {
    const inputUrl = process.argv[2] || "https://www.data.gov.in/resource/stateut-wise-length-roads-under-sail-and-nmdc-type-surface-india-31-03-2021-0";
    
    // If user passed a direct file URL (.csv / .xlsx / .pdf)
    if (inputUrl.match(/\.(csv|xlsx|xls|pdf)($|\?)/i)) {
        downloadFile(inputUrl)
            .then(filePath => {
                if (filePath.endsWith(".csv") || filePath.endsWith(".xlsx")) {
                    parseExcelFile(filePath);
                }
            })
            .catch(console.error);
    } else {
        scrapeAndIngestDocuments(inputUrl)
            .then(res => {
                console.log("\n✅ Ingestion Summary:", JSON.stringify({
                    title: res.title,
                    docsFound: res.foundDocumentUrls.length,
                    filesDownloaded: res.downloadedFilePaths.length,
                    spreadsheetsParsed: res.parsedSpreadsheets.length
                }, null, 2));
            })
            .catch(console.error);
    }
}

export default {
    downloadFile,
    scrapeAndIngestDocuments
};
