import crypto from "crypto";

/**
 * Categorizes the data based on text and column keywords.
 */
function detectCategory(text = "") {
    const lower = text.toLowerCase();
    if (lower.match(/road|highway|bridge|transport|pavement|surface|construction|traffic|rail/)) {
        return "Infrastructure & Transport";
    }
    if (lower.match(/oil|petroleum|fuel|gas|energy|power|solar|electric|lpg|diesel|crude/)) {
        return "Energy & Resources";
    }
    if (lower.match(/health|hospital|medical|doctor|vaccine|disease|patient|sanitation/)) {
        return "Public Health & Sanitation";
    }
    if (lower.match(/water|river|irrigation|agriculture|crop|farmer|soil|rainfall/)) {
        return "Agriculture & Environment";
    }
    if (lower.match(/school|education|student|teacher|university|literacy|scholarship/)) {
        return "Education & Youth";
    }
    if (lower.match(/budget|revenue|tax|expenditure|finance|fund|grant|economy/)) {
        return "Economy & Civic Budget";
    }
    return "Civic & Public Affairs";
}

/**
 * Cleans and formats numbers into readable human representations (e.g. 1.2M, 45.2K, or formatted commas).
 */
function formatNumber(val) {
    const num = parseFloat(String(val).replace(/,/g, ""));
    if (isNaN(num)) return String(val);
    if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(2)} Lakh`;
    if (num >= 1000) return num.toLocaleString("en-IN");
    return String(num);
}

/**
 * Synthesizes a citizen-friendly Civic Action Card from Data.gov.in API records.
 */
function summarizeDataGovRecords(data, context = {}) {
    const records = data.records || [];
    const fields = data.field || [];
    const title = context.title || "Government Open Data Resource";
    const category = detectCategory(title + " " + fields.map(f => f.name || f.id || "").join(" "));

    const keyMetrics = [];
    const summaryPoints = [];

    // Total records metric
    keyMetrics.push({
        label: "Total Records in Dataset",
        value: `${data.total || records.length}`
    });

    if (records.length > 0) {
        const firstRecord = records[0];
        const keys = Object.keys(firstRecord);

        // Identify product/category, date, and numeric quantity fields
        const numericKeys = keys.filter(k => {
            const val = firstRecord[k];
            return !isNaN(parseFloat(val)) && !k.toLowerCase().includes("date") && !k.toLowerCase().includes("year");
        });

        const labelKeys = keys.filter(k => !numericKeys.includes(k) && !k.toLowerCase().includes("date"));

        // Extract top 3 items
        const sampleItems = records.slice(0, 3).map(r => {
            const labelVal = labelKeys.map(k => r[k]).filter(Boolean).join(" - ");
            const numVal = numericKeys.map(k => `${k}: ${formatNumber(r[k])}`).filter(Boolean).join(", ");
            return labelVal ? `${labelVal} (${numVal || "Active"})` : numVal;
        }).filter(Boolean);

        if (sampleItems.length > 0) {
            summaryPoints.push(`Tracks detailed metrics across major public entities: ${sampleItems.join("; ")}.`);
        }

        // Highlight latest recording period
        const yearVal = firstRecord.year || firstRecord._year_ || firstRecord.Year;
        const monthVal = firstRecord.month || firstRecord._month_ || firstRecord.Month;
        if (yearVal || monthVal) {
            summaryPoints.push(`Latest recorded reporting period: ${[monthVal, yearVal].filter(Boolean).join(" ")}.`);
        }

        // Add prominent numeric metric
        if (numericKeys.length > 0 && records[0][numericKeys[0]]) {
            keyMetrics.push({
                label: `Sample ${numericKeys[0].replace(/_/g, " ").toUpperCase()}`,
                value: formatNumber(records[0][numericKeys[0]])
            });
        }
    }

    summaryPoints.push("Published by government authorities to ensure civic transparency, resource allocation, and accountability.");

    const votingPrompt = `Should local and regional authorities prioritize resource allocation and operational policy updates based on these ${title} findings?`;

    return {
        category,
        summaryPoints,
        keyMetrics,
        votingPrompt
    };
}

/**
 * Synthesizes a citizen-friendly Civic Action Card from an Excel / CSV dataset.
 */
function summarizeSpreadsheetData(data, context = {}) {
    const rows = data.rows || [];
    const title = context.title || data.fileName || "Public Spreadsheet Dataset";
    const category = detectCategory(title + " " + (data.sheets || []).join(" "));

    const keyMetrics = [];
    const summaryPoints = [];

    keyMetrics.push({
        label: "Total Rows Analyzed",
        value: `${rows.length}`
    });

    if (rows.length > 0) {
        const firstRow = rows[0];
        const keys = Object.keys(firstRow);

        summaryPoints.push(`Spreadsheet dataset containing ${rows.length} tabular entries across ${keys.length} tracked attributes.`);

        // Find primary numeric totals
        const numericCol = keys.find(k => !isNaN(parseFloat(firstRow[k])) && !k.toLowerCase().includes("id"));
        if (numericCol) {
            let sum = 0;
            let count = 0;
            for (const r of rows) {
                const num = parseFloat(r[numericCol]);
                if (!isNaN(num)) {
                    sum += num;
                    count++;
                }
            }
            if (count > 0) {
                keyMetrics.push({
                    label: `Aggregated ${numericCol}`,
                    value: formatNumber(sum)
                });
                summaryPoints.push(`Total cumulative ${numericCol} recorded across all entries: ${formatNumber(sum)}.`);
            }
        }

        const labelCol = keys.find(k => isNaN(parseFloat(firstRow[k])));
        if (labelCol) {
            const samples = rows.slice(0, 3).map(r => r[labelCol]).filter(Boolean);
            if (samples.length > 0) {
                summaryPoints.push(`Sample tracked regions/items: ${samples.join(", ")}.`);
            }
        }
    }

    summaryPoints.push("Data allows citizens to monitor civic implementation progress and hold local administrations accountable.");

    const votingPrompt = `Should the municipal/state council review and publish a public action plan addressing the findings in ${title}?`;

    return {
        category,
        summaryPoints,
        keyMetrics,
        votingPrompt
    };
}

/**
 * Synthesizes a citizen-friendly Civic Action Card from a scraped webpage or PDF document.
 */
function summarizeWebpageContent(data, context = {}) {
    const markdown = data.markdown || "";
    const title = data.title || context.title || "Civic Public Notice";
    const category = detectCategory(title + " " + markdown.slice(0, 500));

    const summaryPoints = [];
    const keyMetrics = [];

    // Extract key headings or paragraphs from markdown
    const lines = markdown.split("\n")
        .map(l => l.trim())
        .filter(l => l.length > 20 && !l.startsWith("!") && !l.startsWith("["));

    const keyLines = lines.slice(0, 3);
    if (keyLines.length > 0) {
        keyLines.forEach(line => summaryPoints.push(line.replace(/^[#*-\s]+/, "")));
    } else {
        summaryPoints.push("Public documentation and civic announcement released by official administrative departments.");
        summaryPoints.push("Provides operational guidelines, public rights, or updates on civil amenities.");
    }

    // Check for attached documents
    if (data.extractedDocumentLinks && data.extractedDocumentLinks.length > 0) {
        keyMetrics.push({
            label: "Attached Official Files",
            value: `${data.extractedDocumentLinks.length} Files`
        });
        summaryPoints.push(`Includes ${data.extractedDocumentLinks.length} official downloadable document(s) (PDF / Excel / Gazettes).`);
    }

    const votingPrompt = `Do you support the proposed measures, policies, and timelines outlined in '${title}'?`;

    return {
        category,
        summaryPoints,
        keyMetrics,
        votingPrompt
    };
}

/**
 * Main Civic Action Card Generator.
 * Transforms any raw ingested data into a standardized, citizen-friendly voting ballot card.
 * 
 * @param {Object} params
 * @param {string} params.type - 'datagov_api' | 'direct_file' | 'webpage_scrape'
 * @param {Object} params.rawData - The extracted payload
 * @param {string} [params.title] - Optional title
 * @param {string} [params.sourceUrl] - Source URL
 * @returns {Object} Standardized Civic Action Card
 */
export function generateCivicActionCard({
    type,
    rawData,
    title,
    sourceUrl
}) {
    let summaryResult;

    if (type === "datagov_api") {
        summaryResult = summarizeDataGovRecords(rawData, { title, sourceUrl });
    } else if (type === "direct_file") {
        summaryResult = summarizeSpreadsheetData(rawData, { title, sourceUrl });
    } else {
        summaryResult = summarizeWebpageContent(rawData, { title, sourceUrl });
    }

    const cleanTitle = title || rawData.title || "Civic Action Proposal";
    const cardId = "card_" + crypto.createHash("md5").update((sourceUrl || cleanTitle) + Date.now()).digest("hex").slice(0, 12);

    const civicCard = {
        id: cardId,
        title: cleanTitle,
        category: summaryResult.category,
        source: rawData.department || rawData.source || "Government Open Portal",
        sourceUrl: sourceUrl || rawData.sourceUrl || "N/A",
        ingestionType: type,
        summary: summaryResult.summaryPoints,
        keyMetrics: summaryResult.keyMetrics,
        voting: {
            question: summaryResult.votingPrompt,
            options: [
                { id: "support", label: "Support Implementation", description: "Approve policy and allocate resources" },
                { id: "oppose", label: "Oppose Implementation", description: "Do not prioritize or reallocate elsewhere" },
                { id: "amend", label: "Needs Public Amendment", description: "Requires revision or additional local feedback" }
            ],
            totalVotes: 0,
            voteCounts: { support: 0, oppose: 0, amend: 0 }
        },
        createdAt: new Date().toISOString(),
        status: "ready_for_review"
    };

    return civicCard;
}

export default {
    generateCivicActionCard
};
