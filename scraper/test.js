import "dotenv/config";
import { ingestCivicData } from "./index.js";
import { getAllCivicCards } from "./pushToServer.js";

const inputArg = process.argv[2] || "7b624b4a-1456-4945-80d0-dfb5e40ddcff";

function printCivicActionCard(card) {
    if (!card) return;

    console.log("\n" + "═".repeat(64));
    console.log(` 🗳️  JAN-SAKSHI CIVIC ACTION CARD [ID: ${card.id}]`);
    console.log("═".repeat(64));
    console.log(` 📌 TITLE:     ${card.title}`);
    console.log(` 🏷️  CATEGORY:  ${card.category}`);
    console.log(` 🏢 SOURCE:    ${card.source}`);
    console.log(` 🌐 URL:       ${card.sourceUrl}`);
    console.log("-".repeat(64));
    console.log(` 🔍 KEY TAKEAWAYS / SUMMARY:`);
    card.summary.forEach((pt, i) => console.log(`   ${i + 1}. ${pt}`));
    
    if (card.keyMetrics && card.keyMetrics.length > 0) {
        console.log("-".repeat(64));
        console.log(` 📊 KEY METRICS:`);
        card.keyMetrics.forEach(m => console.log(`   • ${m.label.padEnd(28)} : ${m.value}`));
    }

    console.log("-".repeat(64));
    console.log(` ❓ CITIZEN VOTING QUESTION:`);
    console.log(`   "${card.voting.question}"`);
    console.log(`\n 🗳️  VOTING OPTIONS:`);
    card.voting.options.forEach((opt, idx) => {
        console.log(`   [${idx + 1}] ${opt.label.padEnd(25)} (${opt.description})`);
    });
    console.log("═".repeat(64));
}

async function main() {
    try {
        const result = await ingestCivicData(inputArg, {
            autoDownloadFiles: true
        });

        console.log(`\n✅ Ingestion Completed (${result.type.toUpperCase()})`);

        if (result.card) {
            printCivicActionCard(result.card);
        }

        const totalStoredCards = getAllCivicCards().length;
        console.log(`\n🗂️  Total Civic Action Cards in Local Storage: ${totalStoredCards}`);
        console.log(`💾 Saved in: scraper/data/cards/`);

    } catch (error) {
        console.error("\n❌ Ingestion Error:", error.message || error);
    }
}

main();
