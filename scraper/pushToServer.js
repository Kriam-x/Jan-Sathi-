import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Saves scraped data to a local JSON file in the scraper/data directory.
 * 
 * @param {string} fileName - File name to save as (e.g. 'monthly_crude_oil.json')
 * @param {Object} data - Data object to save
 * @returns {string} Path to the saved file
 */
export function saveScrapedData(fileName, data) {
    const dataDir = path.join(__dirname, "data");
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    const filePath = path.join(dataDir, fileName.endsWith(".json") ? fileName : `${fileName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    console.log(`[Storage] 💾 Saved scraped data to ${filePath}`);
    return filePath;
}

/**
 * Loads scraped data from a JSON file in the scraper/data directory.
 * 
 * @param {string} fileName - File name to load
 * @returns {Object} Parsed JSON data
 */
export function loadScrapedData(fileName) {
    const filePath = path.join(__dirname, "data", fileName.endsWith(".json") ? fileName : `${fileName}.json`);
    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
}

/**
 * Saves a generated Civic Action Card to scraper/data/cards/ and updates the master index.
 * 
 * @param {Object} cardData - Civic Action Card object
 * @returns {string} Path to the saved card file
 */
export function saveCivicCard(cardData) {
    const cardsDir = path.join(__dirname, "data", "cards");
    if (!fs.existsSync(cardsDir)) {
        fs.mkdirSync(cardsDir, { recursive: true });
    }

    // 1. Save individual card file
    const cardFilePath = path.join(cardsDir, `${cardData.id}.json`);
    fs.writeFileSync(cardFilePath, JSON.stringify(cardData, null, 2), "utf-8");
    console.log(`[Card Storage] 🗂️ Saved Civic Action Card: ${cardData.id} (${cardData.title})`);

    // 2. Update master index `all_cards.json`
    const indexPath = path.join(cardsDir, "all_cards.json");
    let allCards = [];
    if (fs.existsSync(indexPath)) {
        try {
            allCards = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
        } catch (e) {
            allCards = [];
        }
    }

    // Replace if existing, or prepend new card
    const existingIdx = allCards.findIndex(c => c.id === cardData.id);
    if (existingIdx >= 0) {
        allCards[existingIdx] = cardData;
    } else {
        allCards.unshift(cardData);
    }

    fs.writeFileSync(indexPath, JSON.stringify(allCards, null, 2), "utf-8");
    return cardFilePath;
}

/**
 * Retrieves all stored Civic Action Cards.
 * 
 * @returns {Array<Object>} List of all civic cards
 */
export function getAllCivicCards() {
    const indexPath = path.join(__dirname, "data", "cards", "all_cards.json");
    if (!fs.existsSync(indexPath)) {
        return [];
    }
    try {
        return JSON.parse(fs.readFileSync(indexPath, "utf-8"));
    } catch (e) {
        return [];
    }
}

/**
 * Retrieves a single Civic Action Card by ID.
 * 
 * @param {string} id - Card ID
 * @returns {Object|null}
 */
export function getCivicCardById(id) {
    const cardPath = path.join(__dirname, "data", "cards", `${id}.json`);
    if (!fs.existsSync(cardPath)) {
        return null;
    }
    return JSON.parse(fs.readFileSync(cardPath, "utf-8"));
}

export default {
    saveScrapedData,
    loadScrapedData,
    saveCivicCard,
    getAllCivicCards,
    getCivicCardById,
    syncCardsToMongoDB
};

import mongoose from "mongoose";
import { Entry } from "../src/models/Entry.js";
import { District } from "../src/models/District.js";

/**
 * Automatically synchronizes all local JSON Civic Action Cards into MongoDB.
 * Ensures the React frontend can fetch and display them immediately.
 */
export async function syncCardsToMongoDB() {
    if (mongoose.connection.readyState === 0) {
        console.log("[MongoDB Sync] Database not connected. Skipping MongoDB sync.");
        return;
    }

    console.log("[MongoDB Sync] Synchronizing Civic Action Cards with MongoDB...");
    const allCards = getAllCivicCards();

    // 1. Fetch all districts to match them by name/code
    let districts = await District.find({}).lean();
    if (districts.length === 0) {
        console.log("[MongoDB Sync] ⚠️ No districts found in database. Auto-seeding base Delhi/Mumbai districts first...");
        const sampleDistricts = [
            {
                name: "Mumbai City",
                state: "Maharashtra",
                code: "MH-MUMBAI-CITY",
                geometry: {
                    type: "Polygon",
                    coordinates: [[[72.8, 18.9], [72.85, 18.9], [72.85, 18.95], [72.8, 18.95], [72.8, 18.9]]]
                }
            },
            {
                name: "Central Delhi",
                state: "Delhi",
                code: "DL-CENTRAL",
                geometry: {
                    type: "Polygon",
                    coordinates: [[[77.1, 28.6], [77.3, 28.6], [77.3, 28.7], [77.1, 28.7], [77.1, 28.6]]]
                }
            },
            {
                name: "South Delhi",
                state: "Delhi",
                code: "DL-SOUTH",
                geometry: {
                    type: "Polygon",
                    coordinates: [[[77.15, 28.5], [77.25, 28.5], [77.25, 28.58], [77.15, 28.58], [77.15, 28.5]]]
                }
            }
        ];
        
        for (const item of sampleDistricts) {
            await District.create(item);
            console.log(`[MongoDB Sync] Created district: ${item.name}`);
        }
        
        districts = await District.find({}).lean();
    }

    // Default to the first available district (usually Central Delhi or Mumbai City)
    const defaultDistrict = districts[0]._id;

    for (const card of allCards) {
        try {
            // Resolve district ID
            let matchedDistrictId = defaultDistrict;
            const distName = card.district || "";
            
            // Try to match district name
            const matchedDist = districts.find(d => 
                distName.toLowerCase().includes(d.name.toLowerCase()) ||
                d.name.toLowerCase().includes(distName.toLowerCase())
            );
            if (matchedDist) {
                matchedDistrictId = matchedDist._id;
            }

            // Extract budget amount as a number
            let cleanBudget = 0;
            if (card.allocatedBudget) {
                const match = card.allocatedBudget.match(/[\d\.]+/);
                if (match) {
                    const val = parseFloat(match[0]);
                    cleanBudget = card.allocatedBudget.toLowerCase().includes("crore") || card.allocatedBudget.toLowerCase().includes("cr") 
                        ? val * 10000000 
                        : val * 100000;
                }
            }

            const formattedDescription = [
                `📁 AGENCY: ${card.executingAgency || "MCD"}`,
                `⏳ TIMELINE: ${card.timeline || "N/A"}`,
                `👀 VERIFIABLE BY SIGHT:\n${card.verifiableBySight || "N/A"}`,
                `📋 SUMMARY:\n${card.summary.join("\n")}`
            ].join("\n\n");

            // Look for existing entry by tenderId (card.id) or title
            let existingEntry = await Entry.findOne({ 
                $or: [
                    { tenderId: card.id },
                    { title: card.title }
                ]
            });

            if (existingEntry) {
                // Update
                existingEntry.description = formattedDescription;
                existingEntry.budgetAmount = cleanBudget;
                existingEntry.category = card.category;
                existingEntry.sourceUrl = card.sourceUrl;
                existingEntry.tenderId = card.id;
                await existingEntry.save();
                // Update the card's MongoDB object reference id
                card.mongoEntryId = existingEntry._id;
            } else {
                // Create new
                const newEntry = await Entry.create({
                    district: matchedDistrictId,
                    title: card.title,
                    description: formattedDescription,
                    category: card.category,
                    budgetAmount: cleanBudget,
                    claimedStatus: "ongoing",
                    sourceUrl: card.sourceUrl,
                    tenderId: card.id,
                    location: { type: "Point", coordinates: [77.2090, 28.6139] },
                    status: "published",
                    datePublished: new Date(card.createdAt)
                });
                card.mongoEntryId = newEntry._id;
            }
        } catch (err) {
            console.error(`[MongoDB Sync] ❌ Failed for card: ${card.title}`, err.message);
        }
    }

    // Save master index with updated mongoEntryIds
    const indexPath = path.join(__dirname, "data", "cards", "all_cards.json");
    fs.writeFileSync(indexPath, JSON.stringify(allCards, null, 2), "utf-8");
    console.log(`[MongoDB Sync] ✅ Successfully synchronized ${allCards.length} cards with MongoDB.`);
}
