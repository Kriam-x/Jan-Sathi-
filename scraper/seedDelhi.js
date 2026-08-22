import { DELHI_CIVIC_FEED } from "./sources/delhiCivicFeed.js";
import { saveCivicCard, getAllCivicCards, syncCardsToMongoDB } from "./pushToServer.js";

/**
 * Automatically seeds all curated Delhi civic action cards into local storage and MongoDB.
 * 
 * @returns {Array<Object>} List of seeded civic cards
 */
export async function seedDelhiCivicData() {
    console.log("\n" + "═".repeat(70));
    console.log(` 🏛️  [JAN-SAKSHI] SEEDING CURATED DELHI CIVIC ACTION DATASET`);
    console.log("═".repeat(70));
    console.log(` 📍 Target City:     NCT of Delhi (All Revenue Districts)`);
    console.log(` 🎯 Selection Theme: Tangible, Citizen-Verifiable Public Works & Policies`);
    console.log(` 📦 Items to Seed:   ${DELHI_CIVIC_FEED.length} Civic Action Cards\n`);

    const seededCards = [];

    for (const item of DELHI_CIVIC_FEED) {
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
            keyMetrics: [
                ...item.keyMetrics,
                { label: "Key Neighborhoods", value: item.neighborhoods.slice(0, 3).join(", ") }
            ],
            voting: {
                question: item.voting.question,
                options: item.voting.options,
                totalVotes: 0,
                voteCounts: {
                    [item.voting.options[0].id]: 0,
                    [item.voting.options[1].id]: 0,
                    [item.voting.options[2].id]: 0
                }
            },
            createdAt: new Date().toISOString(),
            status: "published_for_voting"
        };

        saveCivicCard(cardObj);
        seededCards.push(cardObj);

        console.log(`  ✅ [${cardObj.category.padEnd(26)}] ${cardObj.title.slice(0, 48)}...`);
    }

    try {
        await syncCardsToMongoDB();
    } catch (e) {
        console.warn("[MongoDB Sync] Warning: Could not sync cards with database:", e.message);
    }

    const totalCards = getAllCivicCards().length;
    console.log("\n" + "-".repeat(70));
    console.log(` 🎉 Successfully seeded ${seededCards.length} Delhi Civic Action Cards!`);
    console.log(` 🗂️  Total Available Cards in Storage: ${totalCards}`);
    console.log(` 💾 Saved in: scraper/data/cards/ & scraper/data/cards/all_cards.json`);
    console.log("═".repeat(70) + "\n");

    return seededCards;
}

// Runnable from terminal: `node scraper/seedDelhi.js`
if (import.meta.url === `file://${process.argv[1]}`) {
    import("../src/config/db.js").then(async (m) => {
        try {
            await m.default();
            await seedDelhiCivicData();
        } catch (err) {
            console.error("Seeding failed:", err.message);
        } finally {
            import("mongoose").then(m => m.default.connection.close());
        }
    }).catch(async (e) => {
        console.warn("Could not load db.js, running local-only seed:", e.message);
        await seedDelhiCivicData();
    });
}

export default seedDelhiCivicData;
