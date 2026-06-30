/**
 * ThreadCounty — Mock AI Analysis Generator
 *
 * Generates realistic, randomized textile analysis results that match the
 * exact data shape returned by analyzeFabricWithGemini().
 *
 * Used automatically when Gemini API is unavailable (quota, network, key issues).
 */

const FABRIC_TYPES = ["Cotton", "Denim", "Linen", "Silk", "Polyester", "Wool", "Rayon", "Canvas"];

const WEAVE_PATTERNS = ["Plain Weave", "Twill Weave", "Satin Weave", "Basket Weave", "Rib Weave", "Herringbone Weave"];

const GRADES = ["A+", "A", "B+"];

const ECO_RATINGS = ["High", "Medium", "Very High"];

const MARKET_PREDICTIONS = ["Premium", "Standard", "High-End", "Economy Plus"];

const AUTHENTICITY_OPTIONS = ["Likely Genuine", "Authentic", "Certified Genuine"];

const FABRIC_MATERIALS = {
  Cotton:    "100% Natural Cotton",
  Denim:     "98% Cotton, 2% Elastane",
  Linen:     "100% Natural Linen",
  Silk:      "100% Mulberry Silk",
  Polyester: "100% Recycled Polyester",
  Wool:      "100% Merino Wool",
  Rayon:     "100% Viscose Rayon",
  Canvas:    "85% Cotton, 15% Polyester",
};

const FABRIC_COSTS = {
  Cotton:    "₹120–₹280 per meter",
  Denim:     "₹250–₹480 per meter",
  Linen:     "₹300–₹550 per meter",
  Silk:      "₹800–₹2,200 per meter",
  Polyester: "₹80–₹200 per meter",
  Wool:      "₹600–₹1,500 per meter",
  Rayon:     "₹140–₹320 per meter",
  Canvas:    "₹180–₹350 per meter",
};

const BEST_USES = {
  Cotton:    ["T-Shirts", "Bedsheets", "Casual Shirts", "Summer Wear"],
  Denim:     ["Jeans", "Jackets", "Shorts", "Workwear"],
  Linen:     ["Summer Shirts", "Trousers", "Table Linens", "Home Decor"],
  Silk:      ["Evening Wear", "Sarees", "Blouses", "Luxury Bedding"],
  Polyester: ["Sportswear", "Windbreakers", "Activewear", "Linings"],
  Wool:      ["Sweaters", "Coats", "Blazers", "Winter Wear"],
  Rayon:     ["Dresses", "Blouses", "Skirts", "Casual Wear"],
  Canvas:    ["Bags", "Totes", "Shoes", "Upholstery"],
};

const RECOMMENDATION_POOLS = {
  Cotton: [
    "Machine wash at 30–40°C for best colour retention.",
    "Tumble dry on low heat to prevent shrinkage.",
    "Iron on medium heat while slightly damp for a crisp finish.",
    "Pre-wash before garment construction to account for shrinkage.",
    "Store in a cool, dry place away from direct sunlight.",
    "Use colour-safe detergent to maintain vibrancy.",
    "Suitable for sensitive skin — hypoallergenic weave detected.",
  ],
  Denim: [
    "Wash inside-out in cold water to preserve indigo dye.",
    "Air dry rather than tumble dry to maintain fabric integrity.",
    "Avoid bleach — use oxygen-based cleaners for stain removal.",
    "Iron on reverse side at medium-high heat.",
    "Store unfolded or hanging to prevent deep crease lines.",
    "Break in gradually — fabric softens naturally with wear.",
  ],
  Linen: [
    "Hand wash or use a gentle machine cycle with cool water.",
    "Avoid high-heat drying — lay flat or hang to air dry.",
    "Iron while damp for best crease removal results.",
    "Use mild, pH-neutral detergent to preserve natural fibres.",
    "Soften naturally over time — avoid fabric softeners.",
    "Best used for warm-weather applications due to breathability.",
  ],
  Silk: [
    "Hand wash only in cool water with a silk-safe detergent.",
    "Never wring or twist — gently press excess water with a towel.",
    "Store away from light to prevent yellowing of fibres.",
    "Dry clean recommended for structured silk garments.",
    "Iron on lowest setting with a pressing cloth between iron and fabric.",
    "Keep away from perfume and deodorant to protect lustre.",
  ],
  Polyester: [
    "Machine wash at 30°C — avoid high temperatures that cause pilling.",
    "Tumble dry on low heat or air dry for shape retention.",
    "Avoid ironing when possible; use low heat if needed.",
    "Use microfibre wash bags to reduce microplastic shedding.",
    "Suitable for high-performance and athletic applications.",
    "Resistant to wrinkles and moisture — low maintenance.",
  ],
  Wool: [
    "Dry clean or hand wash gently in cool water.",
    "Lay flat to dry — never hang, as it stretches the fibre.",
    "Store folded with cedar blocks to deter moths.",
    "Avoid rubbing or agitation — this causes irreversible felting.",
    "Steam rather than iron for wrinkle removal.",
    "Excellent insulation — ideal for cold-climate applications.",
  ],
  Rayon: [
    "Hand wash or dry clean only — machine washing causes shrinkage.",
    "Do not wring or twist the fabric.",
    "Lay flat or hang immediately to prevent deep creasing.",
    "Iron on low heat while still damp.",
    "Avoid prolonged sun exposure — UV degrades rayon fibres.",
    "Suitable for draped and flowy garment silhouettes.",
  ],
  Canvas: [
    "Spot clean with a damp cloth and mild soap.",
    "Machine wash heavy canvas on a gentle cycle at 30°C.",
    "Air dry completely before use or storage to prevent mildew.",
    "Treat with a fabric protector spray for water resistance.",
    "Ideal for load-bearing applications — excellent tensile strength.",
    "Can be painted or printed on — good surface for customization.",
  ],
};

const DEFECT_POOLS = [
  "No visible structural defects detected.",
  "No staining or discolouration observed.",
  "No holes or thread pull visible.",
  "Minimal colour variation within normal manufacturing tolerance.",
  "Weave density consistent throughout sampled area.",
  "No pilling detected on surface.",
  "Selvage edges appear uniform and intact.",
];

const DEFECT_ISSUES = [
  "Minor thread irregularity detected — within acceptable range.",
  "Slight weave inconsistency in corner region.",
  "Low-level surface pilling — may occur with extended use.",
];

// ─── Utilities ──────────────────────────────────────────────────────────────

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickN(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

// ─── Main Generator ─────────────────────────────────────────────────────────

/**
 * Generate a realistic, randomized fabric analysis result.
 * Matches the exact shape returned by analyzeFabricWithGemini().
 *
 * @returns {object} Full analysis result with aiSource: "mock"
 */
export function generateMockAnalysis() {
  const fabricType  = pick(FABRIC_TYPES);
  const pattern     = pick(WEAVE_PATTERNS);
  const grade       = pick(GRADES);

  // Score ranges by grade
  const scoreRange = grade === "A+" ? [90, 99] : grade === "A" ? [81, 89] : [75, 80];
  const qualityScore  = randInt(...scoreRange);
  const confidence    = randInt(85, 98);

  // Thread counts
  const warpCount     = randInt(40, 130);
  const weftCount     = randInt(40, 120);
  const tpi           = warpCount + weftCount;
  const threadDensity = `${tpi} TPI`;

  // GSM by fabric type
  const gsmRanges = {
    Cotton:    [120, 200],
    Denim:     [200, 350],
    Linen:     [130, 220],
    Silk:      [100, 160],
    Polyester: [100, 220],
    Wool:      [180, 320],
    Rayon:     [110, 180],
    Canvas:    [220, 350],
  };
  const [gsmMin, gsmMax] = gsmRanges[fabricType] || [120, 250];
  const estimatedGSM = randInt(gsmMin, gsmMax);

  const sustainabilityScore = randInt(70, 96);
  const ecoFriendlyRating   = sustainabilityScore >= 88 ? "Very High" : sustainabilityScore >= 76 ? "High" : "Medium";

  const status = grade === "A+" ? "Premium Quality" : grade === "A" ? "High Quality" : "Standard Quality";

  const recommendations = pickN(RECOMMENDATION_POOLS[fabricType] || RECOMMENDATION_POOLS.Cotton, 3);
  const uses            = pickN(BEST_USES[fabricType] || BEST_USES.Cotton, 3);

  // 20% chance of a minor defect note
  const hasMinorDefect = Math.random() < 0.2;
  const defectDetection = hasMinorDefect
    ? [pick(DEFECT_ISSUES), ...pickN(DEFECT_POOLS, 2)]
    : pickN(DEFECT_POOLS, 3);

  const possibleDefects = hasMinorDefect ? [pick(DEFECT_ISSUES)] : [];

  const summaries = [
    `This ${fabricType.toLowerCase()} sample exhibits a well-defined ${pattern.toLowerCase()} structure with ${threadDensity} and an estimated GSM of ${estimatedGSM}. The weave consistency and yarn quality indicate ${status.toLowerCase()} characteristics. Recommended for professional ${uses[0].toLowerCase()} and ${uses[1].toLowerCase()} applications.`,
    `Visual analysis confirms a high-quality ${fabricType.toLowerCase()} textile with ${pattern.toLowerCase()} construction. Thread density reads ${threadDensity} with ${warpCount} warp and ${weftCount} weft threads per inch. At ${estimatedGSM} GSM, this fabric is well-suited for ${uses[0].toLowerCase()} production with a quality grade of ${grade}.`,
    `The ${fabricType.toLowerCase()} fabric sample shows consistent ${pattern.toLowerCase()} weave at ${threadDensity}. GSM measurement of ${estimatedGSM} places this material in the ${status.toLowerCase()} category. Ideal use cases include ${uses.join(", ").toLowerCase()}.`,
  ];

  return {
    isFabric:               true,
    fabricType,
    material:               FABRIC_MATERIALS[fabricType] || fabricType,
    threadDensity,
    warpCount,
    weftCount,
    pattern,
    estimatedGSM,
    qualityScore,
    confidence,
    grade,
    recommendations,
    possibleDefects,
    summary:                pick(summaries),
    costEstimation:         FABRIC_COSTS[fabricType] || "₹150–₹350 per meter",
    sustainabilityScore,
    ecoFriendlyRating,
    defectDetection,
    bestUseRecommendation:  uses,
    marketQualityPrediction: pick(MARKET_PREDICTIONS),
    fabricAuthenticity:     pick(AUTHENTICITY_OPTIONS),
    aiSource:               "mock",
    _mockGenerated:         true,
  };
}
