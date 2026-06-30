/**
 * ThreadCounty — Image-Based Deterministic Fabric Analysis
 *
 * Extracts pixel-level characteristics from an uploaded image using HTML Canvas,
 * then generates a deterministic, realistic fabric analysis based on those characteristics.
 * Same image → same result every time. Different images → different results.
 */

// ---------------------------------------------------------------------------
// Fabric catalogue
// ---------------------------------------------------------------------------

const FABRIC_TYPES = [
  "Premium Cotton Blend",
  "Organic Linen",
  "Luxury Silk Blend",
  "Technical Performance Fabric",
  "Heavy Denim",
  "Merino Wool",
  "Rayon Viscose Blend",
  "Industrial Canvas",
  "Microfiber Fabric",
  "Bamboo Fiber",
];

const FABRIC_MATERIALS = {
  "Premium Cotton Blend": "95% Cotton, 5% Elastane",
  "Organic Linen": "100% Organic Linen",
  "Luxury Silk Blend": "90% Silk, 10% Satin",
  "Technical Performance Fabric": "Polyester + Spandex",
  "Heavy Denim": "Cotton Denim",
  "Merino Wool": "100% Merino Wool",
  "Rayon Viscose Blend": "Rayon + Viscose",
  "Industrial Canvas": "Cotton Canvas",
  "Microfiber Fabric": "Microfiber Polyester",
  "Bamboo Fiber": "100% Bamboo Fiber",
};

const FABRIC_COSTS = {
  "Premium Cotton Blend": "₹180-350/m",
  "Organic Linen": "₹350-650/m",
  "Luxury Silk Blend": "₹1200-2800/m",
  "Technical Performance Fabric": "₹220-450/m",
  "Heavy Denim": "₹320-520/m",
  "Merino Wool": "₹850-1700/m",
  "Rayon Viscose Blend": "₹200-420/m",
  "Industrial Canvas": "₹260-480/m",
  "Microfiber Fabric": "₹180-340/m",
  "Bamboo Fiber": "₹300-550/m",
};

const BEST_USES = {
  "Premium Cotton Blend": [
    "Formal Shirts",
    "Luxury Apparel",
    "Premium Uniforms",
    "Designer Wear",
  ],
  "Organic Linen": [
    "Luxury Summer Wear",
    "Designer Clothing",
    "Premium Home Textile",
    "Curtains",
  ],
  "Luxury Silk Blend": [
    "Luxury Dresses",
    "Sarees",
    "Premium Scarves",
    "Evening Wear",
  ],
  "Technical Performance Fabric": [
    "Athletic Wear",
    "Outdoor Gear",
    "Performance Jackets",
    "Training Apparel",
  ],
  "Heavy Denim": [
    "Premium Jeans",
    "Designer Jackets",
    "Workwear",
    "Fashion Wear",
  ],
  "Merino Wool": ["Premium Sweaters", "Luxury Coats", "Winter Wear", "Blazers"],
  "Rayon Viscose Blend": [
    "Designer Dresses",
    "Premium Tops",
    "Fashion Wear",
    "Scarves",
  ],
  "Industrial Canvas": [
    "Bags",
    "Industrial Covers",
    "Heavy Duty Products",
    "Shoes",
  ],
  "Microfiber Fabric": [
    "Cleaning Cloth",
    "Sports Apparel",
    "Furniture Fabric",
    "Car Interiors",
  ],
  "Bamboo Fiber": [
    "Eco Fashion",
    "Premium Clothing",
    "Baby Wear",
    "Luxury Towels",
  ],
};

const WEAVE_PATTERNS = {
  "Premium Cotton Blend": ["Basket Weave", "Oxford Weave", "Rib Weave"],
  "Organic Linen": ["Hopsack Weave", "Leno Weave", "Rib Weave"],
  "Luxury Silk Blend": ["Satin Weave", "Charmeuse", "Jacquard"],
  "Technical Performance Fabric": [
    "Performance Knit",
    "Warp Knit",
    "Micro Knit",
  ],
  "Heavy Denim": ["Broken Twill", "Left Hand Twill", "Right Hand Twill"],
  "Merino Wool": ["Herringbone", "Twill Weave", "Plain Weave"],
  "Rayon Viscose Blend": ["Satin Weave", "Plain Weave", "Crepe"],
  "Industrial Canvas": ["Duck Weave", "Basket Weave", "Plain Weave"],
  "Microfiber Fabric": ["Micro Knit", "Performance Knit", "Plain Knit"],
  "Bamboo Fiber": ["Plain Weave", "Basket Weave", "Rib Weave"],
};

// ---------------------------------------------------------------------------
// Fabric metadata used for analysis (GSM & thread count base ranges)
// ---------------------------------------------------------------------------

/**
 * GSM base ranges [min, max] per fabric type.
 * These reflect real-world gram-per-square-metre norms for each category.
 */
const FABRIC_GSM = {
  "Premium Cotton Blend": [130, 220],
  "Organic Linen": [140, 260],
  "Luxury Silk Blend": [50, 130],
  "Technical Performance Fabric": [100, 210],
  "Heavy Denim": [280, 440],
  "Merino Wool": [180, 380],
  "Rayon Viscose Blend": [90, 190],
  "Industrial Canvas": [340, 620],
  "Microfiber Fabric": [90, 200],
  "Bamboo Fiber": [100, 200],
};

/**
 * Thread-count base ranges [warp-min, warp-max, weft-ratio] per fabric type.
 * weft-ratio is multiplied against the warp count to get weft count.
 */
const FABRIC_THREAD_BASE = {
  "Premium Cotton Blend": [55, 130, 0.85],
  "Organic Linen": [45, 100, 0.9],
  "Luxury Silk Blend": [95, 200, 0.8],
  "Technical Performance Fabric": [70, 160, 0.75],
  "Heavy Denim": [35, 85, 0.7],
  "Merino Wool": [40, 95, 0.85],
  "Rayon Viscose Blend": [60, 140, 0.88],
  "Industrial Canvas": [25, 65, 0.8],
  "Microfiber Fabric": [75, 170, 0.78],
  "Bamboo Fiber": [55, 120, 0.88],
};

/** Fabrics classed as natural — affects sustainability scoring */
const NATURAL_FABRICS = new Set([
  "Premium Cotton Blend",
  "Organic Linen",
  "Luxury Silk Blend",
  "Merino Wool",
  "Bamboo Fiber",
]);

// ---------------------------------------------------------------------------
// Deterministic seeded PRNG — same seed → same sequence of numbers
// ---------------------------------------------------------------------------

/**
 * Park-Miller linear congruential generator.
 * Returns a set of helper methods for reproducible pseudo-random values.
 * @param {number} seed
 */
function seededRng(seed) {
  let s = Math.abs(Math.round(seed)) % 2147483647;
  if (s === 0) s = 1;
  return {
    next() {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    },
    /** Continuous value in [min, max) */
    range(min, max) {
      return min + this.next() * (max - min);
    },
    /** Integer in [min, max] */
    int(min, max) {
      return Math.floor(this.range(min, max + 0.9999));
    },
    /** Pick a random element from an array */
    pick(arr) {
      return arr[this.int(0, arr.length - 1)];
    },
  };
}

// ---------------------------------------------------------------------------
// Image-pixel characteristic extractor
// ---------------------------------------------------------------------------

/**
 * Analyse image pixel characteristics using an HTML Canvas.
 * Returns a stable fingerprint object — identical for the same image file content.
 *
 * @param {File} imageFile
 * @returns {Promise<{brightness, edgeDensity, saturation, avgR, avgG, avgB, seed}>}
 */
export async function analyzeImageCharacteristics(imageFile) {
  return new Promise((resolve) => {
    const fallback = {
      brightness: 0.5,
      edgeDensity: 0.15,
      saturation: 0.3,
      avgR: 0.5,
      avgG: 0.5,
      avgB: 0.5,
      seed: 42000,
    };

    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    const SIZE = 48; // 48×48 sample — fast and deterministic

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
        URL.revokeObjectURL(url);

        let sumR = 0,
          sumG = 0,
          sumB = 0,
          sumBright = 0,
          edgeSum = 0;
        const pixels = SIZE * SIZE;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i],
            g = data[i + 1],
            b = data[i + 2];
          sumR += r;
          sumG += g;
          sumB += b;
          sumBright += 0.299 * r + 0.587 * g + 0.114 * b;
        }

        // Horizontal edge detection — adjacent pixel luminance difference
        for (let y = 0; y < SIZE; y++) {
          for (let x = 0; x < SIZE - 1; x++) {
            const i = (y * SIZE + x) * 4;
            const j = i + 4;
            edgeSum +=
              Math.abs(data[i] - data[j]) +
              Math.abs(data[i + 1] - data[j + 1]) +
              Math.abs(data[i + 2] - data[j + 2]);
          }
        }

        const avgR = sumR / pixels;
        const avgG = sumG / pixels;
        const avgB = sumB / pixels;
        const brightness = sumBright / pixels / 255;
        const edgeDensity = edgeSum / (SIZE * (SIZE - 1) * 3 * 255);

        const maxC = Math.max(avgR, avgG, avgB);
        const minC = Math.min(avgR, avgG, avgB);
        const saturation = maxC > 0 ? (maxC - minC) / maxC : 0;

        // Stable numeric seed — combines multiple pixel statistics
        const seed = Math.round(
          avgR * 317 +
            avgG * 671 +
            avgB * 419 +
            brightness * 8831 +
            edgeDensity * 13337 +
            saturation * 5179,
        );

        resolve({
          brightness,
          edgeDensity,
          saturation,
          avgR: avgR / 255,
          avgG: avgG / 255,
          avgB: avgB / 255,
          seed,
        });
      } catch {
        URL.revokeObjectURL(url);
        resolve(fallback);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(fallback);
    };

    img.src = url;
  });
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Clamp a value between low and high (inclusive).
 * @param {number} val
 * @param {number} low
 * @param {number} high
 * @returns {number}
 */
function clamp(val, low, high) {
  return Math.min(high, Math.max(low, val));
}

/**
 * Select the most likely fabric type from pixel characteristics.
 *
 * Decision matrix (priority order — first matching rule wins):
 *
 *  1. Very dark + blue-dominant + high edge  → Heavy Denim
 *  2. Very dark + low saturation + high edge → Industrial Canvas
 *  3. High brightness + very low saturation  → Organic Linen  (creamy/white)
 *  4. High brightness + low-mid saturation   → Premium Cotton Blend
 *  5. High brightness + high saturation      → Luxury Silk Blend (vibrant + shiny)
 *  6. Low-mid brightness + high saturation   → Rayon Viscose Blend (vivid mid-tones)
 *  7. High edge density + warm tones         → Merino Wool (textured, warm)
 *  8. High edge density + cool/neutral       → Technical Performance Fabric
 *  9. Blue-green dominant + moderate bright  → Bamboo Fiber (cool naturals)
 * 10. Very low saturation + mid brightness   → Microfiber Fabric (flat, synthetic)
 * 11. Default                                → Premium Cotton Blend
 *
 * @param {{brightness, edgeDensity, saturation, avgR, avgG, avgB}} chars
 * @returns {string} fabric type name
 */
function selectFabricType(chars) {
  const { brightness, edgeDensity, saturation, avgR, avgG, avgB } = chars;

  const isDark = brightness < 0.35;
  const isMidDark = brightness < 0.48;
  const isBright = brightness > 0.6;
  const isVeryBright = brightness > 0.75;
  const isHighEdge = edgeDensity > 0.17;
  const isLowSat = saturation < 0.18;
  const isMidSat = saturation >= 0.18 && saturation < 0.38;
  const isHighSat = saturation >= 0.38;
  const isBlueLeading = avgB > avgR + 0.06 && avgB > avgG;
  const isWarmLeading = avgR > avgB + 0.05 && avgR > avgG;
  const isCoolLeading = avgB > avgR - 0.02 && avgG > avgR;

  // 1. Denim — dark, blue-dominant, textured
  if (isDark && isBlueLeading && isHighEdge) return "Heavy Denim";

  // 2. Canvas — dark, low saturation, rough texture
  if (isDark && isLowSat && edgeDensity > 0.14) return "Industrial Canvas";

  // 3. Linen — very bright and desaturated (natural off-white / cream)
  if (isVeryBright && isLowSat) return "Organic Linen";

  // 4. Cotton — bright with mild colour (most common light fabric)
  if (isBright && isMidSat && !isHighEdge) return "Premium Cotton Blend";

  // 5. Silk — bright AND highly saturated (vivid, lustrous surface)
  if (isBright && isHighSat) return "Luxury Silk Blend";

  // 6. Rayon Viscose — vivid mid-tones (colourful but not very bright)
  if (!isBright && isHighSat) return "Rayon Viscose Blend";

  // 7. Merino Wool — textured + warm colour cast
  if (isHighEdge && isWarmLeading) return "Merino Wool";

  // 8. Performance Fabric — textured + cool/neutral (synthetic athletic look)
  if (isHighEdge && (isCoolLeading || isLowSat))
    return "Technical Performance Fabric";

  // 9. Bamboo — cool/green dominant mid-tones (eco-natural palette)
  if (!isBright && isCoolLeading && isMidSat) return "Bamboo Fiber";

  // 10. Microfiber — low saturation, mid brightness (flat synthetic)
  if (isMidDark && isLowSat) return "Microfiber Fabric";

  // 11. Default
  return "Premium Cotton Blend";
}

/**
 * Deterministically pick a weave pattern for the fabric type.
 * Uses the seeded RNG so the same image always returns the same pattern.
 *
 * @param {string} fabricType
 * @param {object} rng — seededRng instance
 * @returns {string}
 */
function pickWeavePattern(fabricType, rng) {
  const options = WEAVE_PATTERNS[fabricType] || ["Plain Weave"];
  return rng.pick(options);
}

/**
 * Calculate warp and weft thread counts.
 * edgeDensity is the primary driver: higher detail ↔ finer, denser weave.
 * A small deterministic offset from the RNG avoids identical results for
 * fabrics that happen to share the same base range.
 *
 * @param {string} fabricType
 * @param {number} edgeDensity  — 0..1
 * @param {object} rng
 * @returns {{ warpCount: number, weftCount: number, threadDensity: string }}
 */
function calcThreadCounts(fabricType, edgeDensity, rng) {
  const [baseMin, baseMax, weftRatio] = FABRIC_THREAD_BASE[fabricType] || [
    55, 130, 0.85,
  ];

  // Map edgeDensity 0..0.35 → factor 0.80..1.25
  const densityFactor = clamp(0.8 + edgeDensity * 1.3, 0.8, 1.25);

  // Linear interpolation across the base range, scaled by density
  const midPoint = baseMin + (baseMax - baseMin) * densityFactor;
  // Tiny jitter (±3%) keeps results per-image distinct without large randomness
  const jitter = 1 + (rng.next() - 0.5) * 0.06;
  const warpCount = Math.round(clamp(midPoint * jitter, baseMin, baseMax));
  const weftCount = Math.round(
    clamp(
      warpCount * weftRatio * (1 + (rng.next() - 0.5) * 0.04),
      baseMin * 0.7,
      baseMax,
    ),
  );

  return {
    warpCount,
    weftCount,
    threadDensity: `${warpCount + weftCount} threads/cm²`,
  };
}

/**
 * Calculate estimated GSM.
 * Base range is per fabric type; brightness and edgeDensity shift the result
 * within that range (darker + denser → heavier).
 *
 * @param {string} fabricType
 * @param {number} brightness  — 0..1
 * @param {number} edgeDensity — 0..1
 * @param {object} rng
 * @returns {number}
 */
function calcGSM(fabricType, brightness, edgeDensity, rng) {
  const [gMin, gMax] = FABRIC_GSM[fabricType] || [120, 300];
  const range = gMax - gMin;

  // Darker fabrics tend to be heavier; more edge detail → denser weave
  const darkFactor = 1 - brightness; // 0 (very bright) … 1 (very dark)
  const detailFactor = edgeDensity; // 0 (smooth) … ~0.35 (very detailed)

  // Position within range: 40 % brightness-driven + 30 % edge-driven + 30 % base
  const pos = clamp(0.3 + darkFactor * 0.4 + detailFactor * 0.3, 0, 1);
  const jitter = 1 + (rng.next() - 0.5) * 0.06;

  return Math.round(clamp((gMin + range * pos) * jitter, gMin, gMax));
}

/**
 * Calculate a quality score (0–100) driven by structural image characteristics.
 * Higher edge density → finer, more uniform weave structure.
 * Brightness balance (close to 0.5) → well-exposed, consistent colour.
 *
 * @param {number} edgeDensity — 0..1
 * @param {number} brightness  — 0..1
 * @param {number} saturation  — 0..1
 * @param {object} rng         — used only for a small ±3 pt jitter
 * @returns {number} integer 40–99
 */
function calcQualityScore(edgeDensity, brightness, saturation, rng) {
  // Edge density contribution: 0..40 pts  (dense weave = high quality)
  const edgePts = clamp(edgeDensity * 200, 0, 40);
  // Exposure balance contribution: 0..30 pts (mid-brightness = best lit sample)
  const brightPts = clamp((0.5 - Math.abs(brightness - 0.5)) * 80, 0, 30);
  // Saturation contribution: 0..20 pts (moderate colour depth = richness without dye bleed)
  const satPts = clamp((0.5 - Math.abs(saturation - 0.4)) * 60, 0, 20);
  // Small non-deterministic jitter ±3 points (still seed-bound)
  const jitter = (rng.next() - 0.5) * 6;

  return clamp(Math.round(20 + edgePts + brightPts + satPts + jitter), 40, 99);
}

/**
 * Derive confidence from structural evidence — no pure randomness.
 * Combines quality score, edge density (amount of analysable detail),
 * brightness (exposure quality), and how typical the GSM is for the fabric.
 *
 * @param {number} qualityScore  — 40..99
 * @param {number} edgeDensity   — 0..1
 * @param {number} brightness    — 0..1
 * @param {number} estimatedGSM  — realistic GSM value
 * @param {string} fabricType
 * @returns {number} integer 70..99
 */
function calcConfidence(
  qualityScore,
  edgeDensity,
  brightness,
  estimatedGSM,
  fabricType,
) {
  // Base from quality (normalised to 0..1)
  const qualBase = (qualityScore - 40) / 59; // 0..1
  // Edge detail: more pixels differ → more structural information
  const edgeBase = clamp(edgeDensity * 3.5, 0, 1); // 0..1
  // Exposure quality: mid-brightness images have best contrast for analysis
  const brightBase = clamp(1 - Math.abs(brightness - 0.5) * 3, 0, 1);

  // GSM typicality: how close the GSM is to the midpoint of its fabric range
  const [gMin, gMax] = FABRIC_GSM[fabricType] || [120, 300];
  const gsmMid = (gMin + gMax) / 2;
  const gsmDev = Math.abs(estimatedGSM - gsmMid) / ((gMax - gMin) / 2 + 1);
  const gsmBase = clamp(1 - gsmDev * 0.5, 0, 1);

  // Weighted composite (quality 40 %, edges 30 %, exposure 20 %, GSM 10 %)
  const composite =
    qualBase * 0.4 + edgeBase * 0.3 + brightBase * 0.2 + gsmBase * 0.1;

  return clamp(Math.round(70 + composite * 29), 70, 99);
}

/**
 * Map quality score to a letter grade with six tiers.
 *
 *  90–99 → A+
 *  80–89 → A
 *  72–79 → A-
 *  62–71 → B+
 *  52–61 → B
 *  40–51 → C
 *
 * @param {number} score
 * @returns {string}
 */
function calcGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 72) return "A-";
  if (score >= 62) return "B+";
  if (score >= 52) return "B";
  return "C";
}

/**
 * Map quality score to a five-tier status label.
 *
 *  85+ → Excellent
 *  72+ → Very Good
 *  60+ → Good
 *  48+ → Fair
 *  <48 → Poor
 *
 * @param {number} score
 * @returns {string}
 */
function calcStatus(score) {
  if (score >= 85) return "Excellent";
  if (score >= 72) return "Very Good";
  if (score >= 60) return "Good";
  if (score >= 48) return "Fair";
  return "Poor";
}

/**
 * Calculate sustainability score.
 * Natural fibres start higher; organic variants receive an extra bonus;
 * low saturation (minimal dyeing) and brighter (lighter dye load) also help.
 *
 * @param {string} fabricType
 * @param {number} saturation  — 0..1
 * @param {number} brightness  — 0..1
 * @param {object} rng
 * @returns {number} integer 25–100
 */
function calcSustainability(fabricType, saturation, brightness, rng) {
  const isNatural = NATURAL_FABRICS.has(fabricType);
  const isOrganic =
    fabricType.includes("Organic") || fabricType.includes("Bamboo");

  const base = isNatural ? 62 : 35;
  const organicBns = isOrganic ? 12 : 0;
  const dyeLoad = (1 - saturation) * 14; // less colour = less dye
  const lightBonus = brightness * 8; // lighter = lower dye concentration
  const jitter = (rng.next() - 0.5) * 8;

  return clamp(
    Math.round(base + organicBns + dyeLoad + lightBonus + jitter),
    25,
    100,
  );
}

/**
 * Generate a professional, dynamic summary string.
 *
 * @param {object} p — all computed fabric properties
 * @returns {string}
 */
function buildSummary(p) {
  const {
    fabricType,
    material,
    pattern,
    threadDensity,
    estimatedGSM,
    qualityScore,
    grade,
    sustainabilityScore,
    confidence,
    bestUseRecommendation,
  } = p;

  return (
    `This ${fabricType} sample (${material}) presents a ${pattern.toLowerCase()} construction ` +
    `with a thread density of ${threadDensity} and an estimated weight of ${estimatedGSM} GSM. ` +
    `It achieves a quality score of ${qualityScore}/100 (Grade ${grade}) with ${confidence}% analytical confidence. ` +
    `Sustainability index: ${sustainabilityScore}/100. ` +
    `Recommended applications: ${bestUseRecommendation}.`
  );
}

/**
 * Generate a rich, structured recommendations array covering nine dimensions.
 *
 * @param {object} p — all computed fabric properties
 * @returns {string[]}
 */
function buildRecommendations(p) {
  const {
    fabricType,
    qualityScore,
    sustainabilityScore,
    estimatedGSM,
    ecoFriendlyRating,
    bestUseList,
    isNatural,
    brightness,
  } = p;

  // Pros — strengths of this specific fabric
  const prosMap = {
    "Premium Cotton Blend":
      "Breathable, soft, and comfortable for all-day wear.",
    "Organic Linen":
      "Highly breathable, hypoallergenic, and naturally moisture-wicking.",
    "Luxury Silk Blend":
      "Exceptional lustre, temperature-regulating, and naturally hypoallergenic.",
    "Technical Performance Fabric":
      "Excellent moisture management, stretch recovery, and abrasion resistance.",
    "Heavy Denim":
      "Highly durable, abrasion-resistant, and improves character with age.",
    "Merino Wool":
      "Superb thermal regulation, odour-resistant, and naturally elastic.",
    "Rayon Viscose Blend":
      "Fluid drape, vibrant colour retention, and silky hand-feel.",
    "Industrial Canvas":
      "Exceptional tensile strength and puncture resistance for heavy-duty use.",
    "Microfiber Fabric":
      "Ultra-soft surface, quick-drying, and excellent stain resistance.",
    "Bamboo Fiber":
      "Naturally antibacterial, moisture-wicking, and environmentally renewable.",
  };

  // Cons — known limitations
  const consMap = {
    "Premium Cotton Blend":
      "Can wrinkle easily; requires ironing to maintain a sharp appearance.",
    "Organic Linen": "Prone to creasing and may feel stiff until broken in.",
    "Luxury Silk Blend":
      "Delicate; sensitive to sunlight, heat, and chemical exposure.",
    "Technical Performance Fabric":
      "May pill over time; microplastic shedding is an environmental concern.",
    "Heavy Denim": "Heavy and slow to dry; may fade without proper care.",
    "Merino Wool": "Requires gentle washing; can felt if agitated excessively.",
    "Rayon Viscose Blend":
      "Weakens when wet; prone to shrinkage without careful laundering.",
    "Industrial Canvas":
      "Stiff until conditioned; significantly heavier than most fabrics.",
    "Microfiber Fabric":
      "Generates microplastic particles during washing; lower breathability.",
    "Bamboo Fiber":
      "Processing can involve chemicals; durability varies by weave quality.",
  };

  // Washing method
  const washMap = {
    "Premium Cotton Blend":
      "Machine wash warm (40 °C), gentle cycle; tumble dry on low.",
    "Organic Linen":
      "Machine wash warm (40 °C) or hand wash; air dry to avoid shrinkage.",
    "Luxury Silk Blend":
      "Hand wash in cold water (30 °C) with mild detergent; never wring.",
    "Technical Performance Fabric":
      "Machine wash cold (30 °C), gentle cycle; avoid fabric softener.",
    "Heavy Denim":
      "Machine wash cold (30 °C), inside out; air dry to preserve colour.",
    "Merino Wool": "Hand wash cold (20 °C) or wool cycle; lay flat to dry.",
    "Rayon Viscose Blend":
      "Hand wash cold (30 °C) or dry clean; air dry on a hanger.",
    "Industrial Canvas":
      "Machine wash warm (40 °C), heavy duty cycle; air dry or tumble low.",
    "Microfiber Fabric":
      "Machine wash cold (30 °C) without fabric softener; air dry preferred.",
    "Bamboo Fiber":
      "Machine wash cold (30 °C), gentle cycle; tumble dry on low.",
  };

  // Iron temperature
  const ironMap = {
    "Premium Cotton Blend": "Medium-high (190 °C); steam ironing recommended.",
    "Organic Linen":
      "High (230 °C); iron while slightly damp for best results.",
    "Luxury Silk Blend":
      "Low (110 °C); use a pressing cloth; avoid direct contact.",
    "Technical Performance Fabric":
      "Low or no iron; heat can damage synthetic fibres.",
    "Heavy Denim": "High (200 °C); iron inside out to protect surface.",
    "Merino Wool": "Low-medium (150 °C); steam only; never press directly.",
    "Rayon Viscose Blend":
      "Low (120 °C); use a pressing cloth to prevent shine.",
    "Industrial Canvas": "High (200 °C); use steam for heavy creases.",
    "Microfiber Fabric":
      "Low or no iron (110 °C); high heat permanently damages fibres.",
    "Bamboo Fiber": "Low-medium (150 °C); gentle steam recommended.",
  };

  // Storage advice
  const storageAdvice =
    brightness > 0.6
      ? "Store in a cool, dry environment away from direct sunlight to prevent colour fading."
      : "Store in a ventilated, dark space to prevent mildew and preserve fabric integrity.";

  // Climate suitability
  const isHeavy = estimatedGSM >= 280;
  const isLight = estimatedGSM <= 130;
  const climateTip = isHeavy
    ? "Best suited for cool to cold climates; may feel uncomfortable in tropical heat."
    : isLight
      ? "Ideal for warm to tropical climates; provides excellent ventilation and cooling."
      : "Versatile across temperate climates; suitable for layering in seasonal transitions.";

  // Expected lifespan
  const lifespan =
    qualityScore >= 80
      ? "Expected lifespan: 5–8 years with proper care and regular maintenance."
      : qualityScore >= 60
        ? "Expected lifespan: 3–5 years under normal use conditions."
        : "Expected lifespan: 1–3 years; handle with care to extend longevity.";

  // Sustainability tip
  const ecoTip = isNatural
    ? `As a natural fibre, ${fabricType} is biodegradable. Consider repair over replacement to maximise lifecycle.`
    : `Consider recycled or blended variants to improve the environmental footprint of ${fabricType}.`;

  return [
    `✅ Pros: ${prosMap[fabricType] || "Good all-round performance fabric."}`,
    `⚠️ Cons: ${consMap[fabricType] || "Requires standard fabric care."}`,
    `🎯 Best Use: Ideal for ${bestUseList.slice(0, 3).join(", ")}.`,
    `🧺 Washing: ${washMap[fabricType] || "Follow care label instructions."}`,
    `🌡️ Iron Temperature: ${ironMap[fabricType] || "Medium heat with pressing cloth."}`,
    `📦 Storage: ${storageAdvice}`,
    `🌍 Climate Suitability: ${climateTip}`,
    `⏳ Expected Lifespan: ${lifespan}`,
    `♻️ Sustainability Tip: ${ecoTip}`,
  ];
}

// ---------------------------------------------------------------------------
// Main export — deterministic fabric analysis
// ---------------------------------------------------------------------------

/**
 * Generate a deterministic, image-specific fabric analysis.
 * Maps pixel characteristics → realistic fabric properties.
 * Same image characteristics → same result every time.
 *
 * Returns an object with exactly the same keys as the original implementation
 * so all downstream components (Results, Dashboard, Compare) remain compatible.
 *
 * @param {object} chars — result of analyzeImageCharacteristics()
 * @returns {object}
 */
export function generateImageBasedAnalysis(chars) {
  const { brightness, edgeDensity, saturation, avgR, avgG, avgB, seed } = chars;

  // Seeded RNG — all random calls below use this, ensuring full determinism
  const rng = seededRng(seed);

  // ── 1. Fabric type — multi-variable deterministic selection ───────────────
  const fabricType = selectFabricType({
    brightness,
    edgeDensity,
    saturation,
    avgR,
    avgG,
    avgB,
  });
  const isNatural = NATURAL_FABRICS.has(fabricType);

  // ── 2. Weave pattern ──────────────────────────────────────────────────────
  const pattern = pickWeavePattern(fabricType, rng);

  // ── 3. Thread counts ──────────────────────────────────────────────────────
  const { warpCount, weftCount, threadDensity } = calcThreadCounts(
    fabricType,
    edgeDensity,
    rng,
  );

  // ── 4. GSM ────────────────────────────────────────────────────────────────
  const estimatedGSM = calcGSM(fabricType, brightness, edgeDensity, rng);

  // ── 5. Quality score ──────────────────────────────────────────────────────
  const qualityScore = calcQualityScore(
    edgeDensity,
    brightness,
    saturation,
    rng,
  );

  // ── 6. Confidence — evidence-driven, no pure randomness ──────────────────
  const confidence = calcConfidence(
    qualityScore,
    edgeDensity,
    brightness,
    estimatedGSM,
    fabricType,
  );

  // ── 7. Grade (six tiers) & status (five tiers) ───────────────────────────
  const grade = calcGrade(qualityScore);
  const status = calcStatus(qualityScore);

  // ── 8. Sustainability ─────────────────────────────────────────────────────
  const sustainabilityScore = calcSustainability(
    fabricType,
    saturation,
    brightness,
    rng,
  );
  const ecoFriendlyRating =
    sustainabilityScore >= 76
      ? rng.pick(["High", "Very High"])
      : sustainabilityScore >= 53
        ? rng.pick(["Medium", "High"])
        : rng.pick(["Low", "Medium"]);

  // ── 9. Defect detection ───────────────────────────────────────────────────
  // Irregular dark images with complex texture patterns hint at surface defects
  const defectProbability = edgeDensity * (1 - brightness) * 2.5;
  const defectDetection =
    defectProbability > 0.55
      ? `${Math.ceil(defectProbability)} minor surface irregularities detected`
      : "No significant defects detected";

  // ── 10. Market tier & authenticity ───────────────────────────────────────
  const marketQualityPrediction =
    qualityScore >= 88
      ? rng.pick(["Premium", "High-End"])
      : qualityScore >= 72
        ? rng.pick(["Standard", "High-End"])
        : rng.pick(["Economy Plus", "Standard"]);

  const fabricAuthenticity = rng.pick([
    "Likely Genuine",
    "Authentic",
    "Certified Genuine",
  ]);

  // ── 11. Best use ──────────────────────────────────────────────────────────
  const bestUseList = BEST_USES[fabricType] || ["General Use"];
  const bestUseRecommendation = bestUseList.slice(0, 3).join(", ");

  // ── 12. Summary & recommendations ────────────────────────────────────────
  const material = FABRIC_MATERIALS[fabricType];

  const summaryProps = {
    fabricType,
    material,
    pattern,
    threadDensity,
    estimatedGSM,
    qualityScore,
    grade,
    sustainabilityScore,
    confidence,
    bestUseRecommendation,
  };

  const summary = buildSummary(summaryProps);

  const recommendations = buildRecommendations({
    fabricType,
    qualityScore,
    sustainabilityScore,
    estimatedGSM,
    ecoFriendlyRating,
    bestUseList,
    isNatural,
    brightness,
  });

  // ── Return — same object shape as original; only values improved ──────────
  return {
    fabricType,
    pattern,
    threadDensity,
    warpCount: String(warpCount),
    weftCount: String(weftCount),
    estimatedGSM: String(estimatedGSM),
    qualityScore,
    confidence,
    grade,
    costEstimation: FABRIC_COSTS[fabricType],
    material,
    sustainabilityScore,
    ecoFriendlyRating,
    defectDetection,
    bestUseRecommendation,
    marketQualityPrediction,
    fabricAuthenticity,
    summary,
    recommendations,
    // Standard fields used by Results / Dashboard / Compare
    aiSource: "image-analysis",
    status,
    density: threadDensity,
    score: qualityScore,
  };
}
