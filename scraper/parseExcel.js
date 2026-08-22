import xlsx from "xlsx";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { saveScrapedData } from "./pushToServer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Parses an Excel (.xlsx, .xls) or .csv file into JSON rows.
 * 
 * @param {string} filePath - Absolute or relative path to the excel/csv file
 * @param {Object} [options={}] - Options (e.g. sheetName)
 * @returns {Array<Object>} Array of row objects
 */
export function parseExcelFile(filePath, options = {}) {
    const resolvedPath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
    
    if (!fs.existsSync(resolvedPath)) {
        throw new Error(`File not found at: ${resolvedPath}`);
    }

    console.log(`[Excel Parser] Reading: ${resolvedPath}`);
    const workbook = xlsx.readFile(resolvedPath);
    const sheetNames = workbook.SheetNames;
    console.log(`[Excel Parser] Found sheets: ${sheetNames.join(", ")}`);

    const targetSheet = options.sheetName || sheetNames[0];
    const worksheet = workbook.Sheets[targetSheet];

    // Convert sheet to JSON rows
    const rows = xlsx.utils.sheet_to_json(worksheet, { defval: "" });
    console.log(`[Excel Parser] Extracted ${rows.length} rows from sheet "${targetSheet}"`);

    return {
        fileName: path.basename(filePath),
        sheets: sheetNames,
        activeSheet: targetSheet,
        totalRows: rows.length,
        rows
    };
}

// Runnable from terminal: `node scraper/parseExcel.js <path-to-file.xlsx>`
if (import.meta.url === `file://${process.argv[1]}`) {
    const fileArg = process.argv[2];
    if (!fileArg) {
        console.log("\nUsage: node scraper/parseExcel.js <path-to-file.xlsx-or-csv>");
        console.log("Example: node scraper/parseExcel.js scraper/data/crude_oil.xlsx\n");
        process.exit(0);
    }

    try {
        const result = parseExcelFile(fileArg);
        const outputJsonName = `${path.basename(fileArg, path.extname(fileArg))}_parsed`;
        const savedPath = saveScrapedData(outputJsonName, result);

        console.log(`\n✅ Successfully parsed ${result.totalRows} rows!`);
        console.log(`💾 Saved structured data to: ${savedPath}`);
        console.log("\n--- Sample First 3 Rows ---");
        console.log(JSON.stringify(result.rows.slice(0, 3), null, 2));
    } catch (err) {
        console.error("❌ Error parsing Excel:", err.message);
    }
}

export default parseExcelFile;
