import { scrapeUrl } from "../index.js";

/**
 * Scrapes and extracts structured metadata and links from a Data.gov.in resource page using Firecrawl.
 * 
 * @param {string} [url] - Target data.gov.in resource URL.
 * @returns {Promise<Object>} Structured resource information.
 */
export async function scrapeDataGovResource(url = "https://www.data.gov.in/resource/monthly-crude-oil-processed-refineries") {
    console.log(`[Firecrawl] Scraping data.gov.in resource: ${url}...`);

    const result = await scrapeUrl(url, {
        formats: ["markdown", "links"]
    });

    const markdown = result.data?.data?.markdown || "";
    const metadata = result.data?.data?.metadata || {};
    const links = result.data?.data?.links || [];

    // Parse key fields from the scraped markdown
    const titleMatch = markdown.match(/##\s+([^\n!]+)/);
    const catalogMatch = markdown.match(/Catalog\s*:\s*\[\*\*([^*]+)\*\*\]\(([^)]+)\)/);
    const downloadsMatch = markdown.match(/Download:\s*\*\*([^*]+)\*\*/);
    const viewsMatch = markdown.match(/Views:\s*\*\*([^*]+)\*\*/);
    const publishedMatch = markdown.match(/Published On:\s*\*\*([^*]+)\*\*/);
    const updatedMatch = markdown.match(/Updated On\s*\*\*([^*]+)\*\*/);
    const ministryMatch = markdown.match(/Ministry \/ State \/ Department \[([^\]]+)\]/);

    const parsedData = {
        title: titleMatch ? titleMatch[1].trim() : metadata.title || "Monthly Crude Oil Processed by Refineries",
        catalog: catalogMatch ? { name: catalogMatch[1], url: catalogMatch[2] } : null,
        stats: {
            downloads: downloadsMatch ? downloadsMatch[1] : "N/A",
            views: viewsMatch ? viewsMatch[1] : "N/A",
            publishedOn: publishedMatch ? publishedMatch[1] : "N/A",
            updatedOn: updatedMatch ? updatedMatch[1] : "N/A"
        },
        department: ministryMatch ? ministryMatch[1] : "Ministry of Petroleum and Natural Gas, PPAC",
        relatedLinks: links.filter(link => 
            link.includes("data.gov.in") || link.includes("ppac.gov.in")
        ),
        rawMarkdown: markdown
    };

    return parsedData;
}

// Runnable directly via `node scraper/sources/exampleSource.js`
if (import.meta.url === `file://${process.argv[1]}`) {
    scrapeDataGovResource()
        .then((data) => {
            console.log("\n=== Extracted Data.gov.in Resource Information ===");
            console.log("Title:      ", data.title);
            console.log("Department: ", data.department);
            console.log("Downloads:  ", data.stats.downloads);
            console.log("Views:      ", data.stats.views);
            console.log("Updated On: ", data.stats.updatedOn);
            console.log("Catalog:    ", data.catalog?.name, `(${data.catalog?.url})`);
            console.log("\nRelated Links (Sample):");
            data.relatedLinks.slice(0, 5).forEach(l => console.log(" -", l));
        })
        .catch(console.error);
}

export default scrapeDataGovResource;
