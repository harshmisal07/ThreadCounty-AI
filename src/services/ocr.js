/**
 * ThreadCounty OCR Service — Tesseract.js powered with Gemini enhancement
 *
 * Primary:  Tesseract.js (reliable, browser-native, no API key needed)
 * Enhance:  Gemini Vision AI (structures raw text into parsed fields, if key is set)
 * Fallback: Pure text parsing (regex-based extraction from raw OCR text)
 */

import { extractOCRWithGemini } from "./gemini";

let _workerReady = null;
let _tesseractWorker = null;

async function getTesseractWorker() {
  if (_workerReady) return _workerReady;

  _workerReady = (async () => {
    try {
      const Tesseract = await import("tesseract.js");
      const worker = await Tesseract.createWorker("eng", 1, {
        workerPath: `https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/worker.min.js`,
        langPath: `https://tessdata.projectnaptha.com/4.0.0`,
        corePath: `https://cdn.jsdelivr.net/npm/tesseract.js-core@6/tesseract-core-simd.wasm.js`,
        logger: () => {},
      });
      _tesseractWorker = worker;
      return worker;
    } catch (err) {
      console.warn("[OCR] Tesseract worker init failed:", err.message);
      return null;
    }
  })();

  return _workerReady;
}

async function extractRawTextWithTesseract(imageFile) {
  try {
    const worker = await getTesseractWorker();
    if (!worker) throw new Error("Tesseract worker not available");

    const url = URL.createObjectURL(imageFile);
    try {
      const { data } = await worker.recognize(url, {
        tessedit_pageseg_mode: "6",
      });
      return data.text || "";
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (err) {
    console.warn("[OCR] Tesseract extraction failed:", err.message);
    return "";
  }
}

function parseRawTextToStructured(rawText) {
  if (!rawText || rawText.trim().length < 3) {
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

  const text = rawText;
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);

  // Fabric composition — percentages + material names
  const compRegex = /(\d{1,3})\s*%\s*(cotton|polyester|poly|nylon|silk|wool|linen|rayon|viscose|acrylic|lycra|spandex|elastane|modal|bamboo|hemp|jute|blend|synthetic|fiber|fibre)/gi;
  const compMatches = [...text.matchAll(compRegex)];
  let fabricComposition = null;
  if (compMatches.length > 0) {
    fabricComposition = compMatches
      .map((m) => `${m[1]}% ${m[2].charAt(0).toUpperCase() + m[2].slice(1).toLowerCase()}`)
      .join(", ");
  }

  // Country of origin
  const countryRegex = /made\s+in\s+([A-Za-z\s]{2,30})/i;
  const countryMatch = text.match(countryRegex);
  const countryOfOrigin = countryMatch ? countryMatch[1].trim() : null;

  // Size
  const sizeRegex = /\bsize[:\s]+([XSLM]{1,3}|\d{1,3}(?:\/\d{1,3})?(?:\s*cm)?)/i;
  const sizeMatch = text.match(sizeRegex);
  const size = sizeMatch ? sizeMatch[1].trim() : null;

  // Care instructions — common washing symbols / words
  const careKeywords = [
    /machine\s*wash\s*\w*/gi,
    /hand\s*wash\s*\w*/gi,
    /dry\s+clean\s*\w*/gi,
    /do\s+not\s+\w+/gi,
    /tumble\s+dry\s*\w*/gi,
    /iron\s*\w*/gi,
    /bleach\s*\w*/gi,
    /warm\s+water/gi,
    /cold\s+water/gi,
    /low\s+heat/gi,
    /gentle\s+cycle/gi,
  ];

  const careInstructions = [];
  for (const pattern of careKeywords) {
    const matches = [...text.matchAll(pattern)];
    for (const m of matches) {
      const instruction = m[0].trim();
      if (instruction.length > 3 && !careInstructions.includes(instruction)) {
        careInstructions.push(instruction.charAt(0).toUpperCase() + instruction.slice(1));
      }
    }
  }

  // Brand name — first short all-caps line or line after "Brand:"
  let brandName = null;
  const brandLabelMatch = text.match(/brand[:\s]+([A-Za-z0-9\s&]{2,30})/i);
  if (brandLabelMatch) {
    brandName = brandLabelMatch[1].trim();
  } else {
    for (const line of lines.slice(0, 5)) {
      if (/^[A-Z][A-Za-z0-9\s&]{2,25}$/.test(line) && line.length < 30 && !line.match(/\d{2,}/)) {
        brandName = line;
        break;
      }
    }
  }

  return {
    hasText: true,
    rawText: text.trim(),
    fabricComposition,
    careInstructions,
    brandName,
    countryOfOrigin,
    size,
    otherDetails: [],
  };
}

/**
 * Main OCR extraction function.
 *
 * Flow:
 *   1. Tesseract.js → raw text (reliable, always works in browser)
 *   2. Gemini Vision AI → structured parsed data (if VITE_GEMINI_API_KEY is set)
 *   3. Fallback → regex-based parsing of raw Tesseract text
 *
 * @param {File} imageFile
 * @returns {Promise<{hasText, rawText, fabricComposition, careInstructions, brandName, countryOfOrigin, size, otherDetails}>}
 */
export async function extractLabelText(imageFile) {
  if (!imageFile) {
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

  // 1. Try Gemini first (most accurate for structured extraction)
  const hasGeminiKey = Boolean(import.meta.env.VITE_GEMINI_API_KEY);
  if (hasGeminiKey) {
    try {
      const geminiResult = await extractOCRWithGemini(imageFile);
      if (geminiResult && geminiResult.hasText) return geminiResult;
    } catch (err) {
      console.warn("[OCR] Gemini extraction failed, falling back to Tesseract:", err.message);
    }
  }

  // 2. Tesseract.js raw OCR
  let rawText = "";
  try {
    rawText = await extractRawTextWithTesseract(imageFile);
  } catch (err) {
    console.warn("[OCR] Tesseract failed:", err.message);
  }

  // 3. Parse the raw text using regex heuristics
  const parsed = parseRawTextToStructured(rawText);

  // If Gemini is available and Tesseract got text, try Gemini to structure it better
  if (hasGeminiKey && rawText && rawText.trim().length > 5) {
    try {
      const geminiResult = await extractOCRWithGemini(imageFile);
      if (geminiResult && geminiResult.hasText) return geminiResult;
    } catch {}
  }

  return parsed;
}

export async function terminateOCRWorker() {
  if (_tesseractWorker) {
    try {
      await _tesseractWorker.terminate();
      _tesseractWorker = null;
      _workerReady = null;
    } catch {}
  }
}
