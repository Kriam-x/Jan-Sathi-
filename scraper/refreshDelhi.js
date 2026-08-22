import { scrapeUrl, ingestCivicData } from "./index.js";
import { getAllCivicCards, saveCivicCard, syncCardsToMongoDB } from "./pushToServer.js";
import { DELHI_CIVIC_FEED } from "./sources/delhiCivicFeed.js";
import { generateCivicActionCard } from "./extractAI.js";

/**
 * Known live official Delhi civic notification & tender portals
 */
export const LIVE_DELHI_PORTALS = [
    {
        url: "https://pwddelhi.gov.in",
        name: "PWD Delhi Notices & Tenders",
        category: "Infrastructure & Transport",
        district: "NCT of Delhi"
    },
    {
        url: "https://delhijalboard.nic.in",
        name: "Delhi Jal Board Water Notices",
        category: "Water & Sanitation",
        district: "NCT of Delhi"
    },
    {
        url: "https://mcdonline.nic.in",
        name: "MCD Sanitation & Public Works",
        category: "Cleanliness & Waste",
        district: "MCD All Zones"
    }
];

/**
 * Refreshes the Delhi Civic Action Cards:
 * 1. Checks existing cards to avoid duplicates.
 * 2. Ingests any updated or newly discovered notices/datasets.
 * 3. Appends new Civic Action Cards to local storage.
 * 
 * @param {Object} [options={}]
 * @param {boolean} [options.crawlLivePortals=false] - Whether to also hit external live portals with Firecrawl
 * @returns {Promise<Object>} Summary of new, existing, and total cards
 */
export async function refreshDelhiFeed(options = {}) {
    console.log("\n" + "═".repeat(70));
    console.log(` 🔄 [JAN-SAKSHI] REFRESHING DELHI CIVIC ACTION FEED`);
    console.log("═".repeat(70));

    const existingCards = getAllCivicCards();
    const existingIds = new Set(existingCards.map(c => c.id));
    const existingTitles = new Set(existingCards.map(c => c.title.toLowerCase().trim()));

    let newCount = 0;
    let updatedCount = 0;
    const newlyAddedCards = [];

    // 1. Sync from Curated Base Feed (Ensures standard baseline is up to date)
    console.log(`\n[Sync 1/2] Checking core Delhi Civic Feed for updates...`);
    for (const item of DELHI_CIVIC_FEED) {
        const isNew = !existingIds.has(item.id);
        const cardObj = {
            id: item.id,
            title: item.title,
            category: item.category,
            district: item.district,
            neighborhoods: item.neighborhoods,
            executingAgency: item.executingAgency,
            allocatedBudget: item.allocatedBudget,
            timeline: item.timeline,
            source: item.source,
            sourceUrl: item.sourceUrl,
            ingestionType: "delhi_civic_feed",
            summary: item.summary,
            verifiableBySight: item.verifiableBySight,
            keyMetrics: item.keyMetrics,
            voting: {
                question: item.voting.question,
                options: item.voting.options,
                totalVotes: existingCards.find(c => c.id === item.id)?.voting?.totalVotes || 0,
                voteCounts: existingCards.find(c => c.id === item.id)?.voting?.voteCounts || {
                    [item.voting.options[0].id]: 0,
                    [item.voting.options[1].id]: 0,
                    [item.voting.options[2].id]: 0
                }
            },
            createdAt: existingCards.find(c => c.id === item.id)?.createdAt || new Date().toISOString(),
            lastRefreshedAt: new Date().toISOString(),
            status: "published_for_voting"
        };

        saveCivicCard(cardObj);

        if (isNew) {
            newCount++;
            newlyAddedCards.push(cardObj);
            existingIds.add(item.id);
            existingTitles.add(item.title.toLowerCase().trim());
        } else {
            updatedCount++;
        }
    }

    // 2. Optional: Live Portal Discovery (Scrapes Delhi government sites for newly published notices)
    if (options.crawlLivePortals) {
        console.log(`\n[Sync 2/2] Scanning live Delhi Government Portals via Firecrawl...`);
        for (const portal of LIVE_DELHI_PORTALS) {
            try {
                console.log(`  🌐 Scanning ${portal.name} (${portal.url})...`);
                const scrapeRes = await scrapeUrl(portal.url, { formats: ["markdown", "links"] });
                const markdown = scrapeRes.data?.data?.markdown || "";
                const title = scrapeRes.data?.data?.metadata?.title || portal.name;

                if (!existingTitles.has(title.toLowerCase().trim()) && markdown.length > 100) {
                    const card = generateCivicActionCard({
                        type: "webpage_scrape",
                        rawData: { markdown, title, department: portal.name, sourceUrl: portal.url },
                        title: `Live Update: ${title.slice(0, 60)}`,
                        sourceUrl: portal.url
                    });

                    saveCivicCard(card);
                    newCount++;
                    newlyAddedCards.push(card);
                    existingTitles.add(title.toLowerCase().trim());
                    console.log(`  ✨ New live notice found & card generated: ${card.title}`);
                }
            } catch (err) {
                console.warn(`  ⚠️ Could not scan ${portal.name}:`, err.message);
            }
        }
    }

    try {
        await syncCardsToMongoDB();
    } catch (e) {
        console.warn("[MongoDB Sync] Warning: Could not sync cards with database:", e.message);
    }

    const allCards = getAllCivicCards();
    console.log("\n" + "-".repeat(70));
    console.log(` ✅ Refresh Complete!`);
    console.log(` ✨ Newly Discovered Cards : ${newCount}`);
    console.log(` 🔄 Updated Existing Cards : ${updatedCount}`);
    console.log(` 🗂️  Total Available Cards  : ${allCards.length}`);
    console.log(` 💾 Saved in: scraper/data/cards/all_cards.json`);
    console.log("═".repeat(70) + "\n");

    return {
        newCardsCount: newCount,
        updatedCardsCount: updatedCount,
        totalCards: allCards.length,
        newCards: newlyAddedCards
    };
}

// Runnable from terminal: `node scraper/refreshDelhi.js [--live]`
if (import.meta.url === `file://${process.argv[1]}`) {
    const isLive = process.argv.includes("--live");
    import("../src/config/db.js").then(async (m) => {
        try {
            await m.default();
            await refreshDelhiFeed({ crawlLivePortals: isLive });
        } catch (err) {
            console.error("Refresh failed:", err.message);
        } finally {
            import("mongoose").then(m => m.default.connection.close());
        }
    }).catch(async (e) => {
        console.warn("Could not load db.js, running local-only refresh:", e.message);
        await refreshDelhiFeed({ crawlLivePortals: isLive });
    });
}

export default refreshDelhiFeed;
