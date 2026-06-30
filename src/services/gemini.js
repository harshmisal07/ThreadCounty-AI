import {
  analyzeImageCharacteristics,
  generateImageBasedAnalysis,
} from "./imageAnalysis";
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-pro"];

function buildUrl(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
  });
}

export async function compressImage(file, maxWidth = 1200, quality = 0.85) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) =>
          resolve(
            new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
              type: "image/jpeg",
            }),
          ),
        "image/jpeg",
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

async function callGemini(body, models = MODELS) {
  let lastErr;
  for (const model of models) {
    try {
      const res = await fetch(buildUrl(model), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 404) continue;
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`HTTP ${res.status}: ${t.slice(0, 200)}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (!String(err.message).includes("404")) break;
    }
  }
  throw lastErr || new Error("All Gemini models failed");
}

export async function analyzeFabricWithGemini(imageFile) {
  if (!GEMINI_API_KEY) {
    return {
      isFabric: false,
      errorMessage: "API key not configured. Please set VITE_GEMINI_API_KEY.",
    };
  }

  const base64 = await fileToBase64(imageFile);
  const mimeType = imageFile.type || "image/jpeg";

  const prompt = `You are an expert textile analyst. Examine this image carefully.

STEP 1 — Is this image textile fabric (woven cloth, knit fabric, thread material, or similar)?

If NOT fabric, respond ONLY:
{"isFabric": false, "message": "This image does not appear to contain textile fabric. Please upload a clear fabric image for analysis."}

If IS fabric, respond ONLY with valid JSON (no markdown):
{
  "isFabric": true,
  "fabricType": "detected fabric type e.g. Cotton, Silk, Polyester, Linen, Wool, Nylon, Denim, Rayon, Blend",
  "material": "primary material composition",
  "threadDensity": "estimated thread density e.g. '120 TPI'",
  "warpCount": <integer threads per inch vertical>,
  "weftCount": <integer threads per inch horizontal>,
  "pattern": "weave pattern e.g. Plain Weave, Twill Weave, Satin Weave, Knit",
  "estimatedGSM": <integer grams per square meter>,
  "qualityScore": <integer 0-100>,
  "confidence": <integer 0-100>,
  "grade": "A+, A, B, or C",
  "recommendations": ["rec 1", "rec 2", "rec 3"],
  "possibleDefects": ["defect if any"] or [],
  "summary": "2-3 sentence professional analysis",

  "costEstimation": "₹150-₹300 per meter",
  "sustainabilityScore": 85,
  "ecoFriendlyRating": "High",
  "defectDetection": ["No visible holes", "No stains"],
  "bestUseRecommendation": ["Shirt","Jeans","Bedsheet"],
  "marketQualityPrediction": "Premium",
  "fabricAuthenticity": "Likely Genuine"
  }

Every value must reflect actual visual analysis. No generic defaults.`;

  try {
    const data = await callGemini({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        topK: 32,
        topP: 1,
        maxOutputTokens: 1024,
      },
    });

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty response from Gemini");

    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const parsed = JSON.parse(cleaned);

    if (parsed.isFabric === false) {
      return {
        isFabric: false,
        errorMessage:
          parsed.message ||
          "This image does not appear to contain textile fabric. Please upload a clear fabric image for analysis.",
      };
    }

    return {
      isFabric: true,
      fabricType: parsed.fabricType || "Unknown",
      material: parsed.material || parsed.fabricType || "Unknown",
      threadDensity: parsed.threadDensity || "N/A",
      warpCount: parsed.warpCount ?? null,
      weftCount: parsed.weftCount ?? null,
      pattern: parsed.pattern || "Unknown",
      estimatedGSM: parsed.estimatedGSM ?? null,
      qualityScore: parsed.qualityScore ?? null,
      confidence: parsed.confidence ?? null,
      grade: parsed.grade || "B",
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations
        : [],
      possibleDefects: Array.isArray(parsed.possibleDefects)
        ? parsed.possibleDefects
        : [],
      summary: parsed.summary || "",
      costEstimation: parsed.costEstimation || "Unknown",

      sustainabilityScore: parsed.sustainabilityScore ?? null,

      ecoFriendlyRating: parsed.ecoFriendlyRating || "Unknown",

      defectDetection: Array.isArray(parsed.defectDetection)
        ? parsed.defectDetection
        : [],

      bestUseRecommendation: Array.isArray(parsed.bestUseRecommendation)
        ? parsed.bestUseRecommendation
        : [],

      marketQualityPrediction: parsed.marketQualityPrediction || "Unknown",

      fabricAuthenticity: parsed.fabricAuthenticity || "Unknown",
      aiSource: "gemini-vision",
    };
  } catch (err) {
    console.error("Gemini fabric analysis failed:", err.message);
    throw err;
  }
}

const TEXTILE_SYSTEM = `You are ThreadCounty's AI assistant — a highly knowledgeable textile and fabric expert. You help users with:
- Fabric types: Cotton, Silk, Polyester, Denim, Linen, Wool, Nylon, Rayon, Blends
- Thread count, GSM, warp, weft, TPI, weave patterns
- Fabric care, washing instructions, durability
- Textile manufacturing, garment production, quality control
- Fabric selection for specific applications (apparel, upholstery, industrial)
- Fabric comparison and recommendations
- Costs, sustainability, certifications (GOTS, OEKO-TEX)
- Fashion trends, fabric innovations

Be concise, professional, and helpful. Format key terms in **bold**. Use bullet points for lists.`;

/**
 * analyzeWithFallback — Production-safe wrapper around analyzeFabricWithGemini.
 *
 * Always returns a valid result. If Gemini fails for ANY reason
 * (quota, network, invalid key, timeout, parse error), silently
 * falls back to a realistic randomized mock analysis.
 *
 * @param {File} imageFile
 * @returns {Promise<object>} Full analysis result (real or mock)
 */
export async function analyzeWithFallback(imageFile) {
  try {
    if (!GEMINI_API_KEY) {
      console.info("[ThreadCounty] No Gemini API key - using Image AI.");

      const chars = await analyzeImageCharacteristics(imageFile);
      return generateImageBasedAnalysis(chars);
    }

    const result = await analyzeFabricWithGemini(imageFile);

    if (result.isFabric === false) {
      return result;
    }

    return result;
  } catch (err) {
    console.warn("Gemini failed. Switching to Image AI.");

    const chars = await analyzeImageCharacteristics(imageFile);
    return generateImageBasedAnalysis(chars);
  }
}
export async function chatWithGemini(messages) {
  if (!GEMINI_API_KEY) throw new Error("API key not configured.");

  const contents = [];
  for (const msg of messages) {
    contents.push({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    });
  }

  try {
    const data = await callGemini({
      system_instruction: { parts: [{ text: TEXTILE_SYSTEM }] },
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
    });

    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I could not generate a response."
    );
  } catch (err) {
    console.error("Gemini chat failed:", err.message);
    throw err;
  }
}

export async function extractOCRWithGemini(imageFile) {
  if (!GEMINI_API_KEY) throw new Error("API key not configured.");

  const base64 = await fileToBase64(imageFile);
  const mimeType = imageFile.type || "image/jpeg";

  const prompt = `Extract all visible text from this fabric/garment label image. Return ONLY valid JSON:
{
  "hasText": true or false,
  "rawText": "all text found verbatim",
  "fabricComposition": "e.g. 60% Cotton 40% Polyester or null",
  "careInstructions": ["instruction 1", "instruction 2"] or [],
  "brandName": "brand name or null",
  "countryOfOrigin": "country or null",
  "size": "size info or null",
  "otherDetails": ["any other label details"] or []
}`;

  try {
    const data = await callGemini({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0.1, maxOutputTokens: 512 },
    });

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      hasText: false,
      rawText: "",
      fabricComposition: null,
      careInstructions: [],
      brandName: null,
      countryOfOrigin: null,
      size: null,
      otherDetails: [],
    };
  }
}
