import crypto from "crypto";

/**
 * Parses Indian currency budget strings into standard INR integer values.
 * e.g., "₹4.5 Cr" -> 45000000, "₹75 Lakh" -> 7500000
 * @param {string} text 
 * @returns {number}
 */
export const parseBudgetText = (text) => {
  if (!text) return 0;

  const cleaned = text.replace(/₹|,|\s/g, "").toLowerCase();
  
  // Crore matching (Cr / Crore)
  const croreMatch = cleaned.match(/([\d.]+)(?:cr|crore)/i);
  if (croreMatch) {
    const num = parseFloat(croreMatch[1]);
    return Math.round(num * 10000000);
  }

  // Lakh matching (Lakh / L)
  const lakhMatch = cleaned.match(/([\d.]+)(?:lakh|l)/i);
  if (lakhMatch) {
    const num = parseFloat(lakhMatch[1]);
    return Math.round(num * 100000);
  }

  // Fallback direct numeric parse
  const directNum = parseFloat(cleaned);
  return isNaN(directNum) ? 0 : Math.round(directNum);
};

/**
 * Maps raw status text to fixed ClaimedStatus enum values.
 * Enum: ['not_started', 'ongoing', 'delayed', 'completed', 'unknown']
 * Unmapped strings return 'unknown'.
 * @param {string} text 
 * @returns {string}
 */
export const mapClaimedStatus = (text) => {
  if (!text) return "unknown";

  const lower = text.toLowerCase();

  if (lower.includes("completed") || lower.includes("finished") || lower.includes("done")) {
    return "completed";
  }

  if (lower.includes("ongoing") || lower.includes("in progress") || lower.includes("under construction") || lower.includes("work started")) {
    return "ongoing";
  }

  if (lower.includes("delayed") || lower.includes("stalled") || lower.includes("pending clearance")) {
    return "delayed";
  }

  if (lower.includes("not started") || lower.includes("tender awarded") || lower.includes("sanctioned") || lower.includes("approved")) {
    return "not_started";
  }

  return "unknown";
};

/**
 * Generates sha256 source hash for deduplication.
 * @param {object} item 
 * @returns {string}
 */
export const generateSourceHash = (item) => {
  const content = `${item.tenderId || ''}-${item.title || ''}-${item.districtName || ''}`;
  return crypto.createHash("sha256").update(content).digest("hex");
};

/**
 * Process raw scraped item with AI/heuristic rules
 * @param {object} rawItem 
 */
export const extractItemData = (rawItem) => {
  const budgetAmount = parseBudgetText(rawItem.rawBudgetText);
  const claimedStatus = mapClaimedStatus(rawItem.rawStatusText);
  const sourceHash = generateSourceHash(rawItem);

  return {
    tenderId: rawItem.tenderId || "",
    officialId: rawItem.tenderId || "",
    title: rawItem.title,
    description: rawItem.description || "",
    category: rawItem.category || "Infrastructure",
    budgetAmount,
    claimedStatus,
    districtName: rawItem.districtName,
    sourceUrl: rawItem.sourceUrl || "",
    sourceHash,
    datePublished: rawItem.datePublished ? new Date(rawItem.datePublished) : new Date(),
    rawItem
  };
};
