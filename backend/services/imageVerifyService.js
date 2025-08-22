const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Infer a minimal mime type from file extension without adding extra deps
const inferMime = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.bmp') return 'image/bmp';
  if (ext === '.heic' || ext === '.heif') return 'image/heic';
  return 'image/jpeg';
};

const parseJsonSafe = (text) => {
  try {
    // Some models might wrap JSON in code fences; strip them
    const cleaned = text.trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '');
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
};

/**
 * Verify whether an image depicts waste/litter/garbage.
 * @param {string} imagePath
 * @returns {Promise<{ isWaste: boolean; score: number; labels?: string[]; reason?: string }>} 
 */
async function verifyWaste(imagePath) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const strictMode = (process.env.WASTE_VERIFY_STRICT || 'true').toLowerCase() !== 'false';

  console.log('🔧 verifyWaste called with:', imagePath);
  console.log('🔑 API Key (first 10 chars):', apiKey ? apiKey.substring(0, 10) + '...' : 'NOT SET');
  console.log('🤖 Model:', modelName);
  console.log('🛡️  Strict mode:', strictMode);

  // If no API key, treat verification as disabled (let reports pass)
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not set. Skipping image verification.');
    return { isWaste: true, score: 1.0, reason: 'Verification disabled (no API key)' };
  }

  console.log('📡 Initializing Gemini API...');
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const bytes = fs.readFileSync(imagePath);
  const mimeType = inferMime(imagePath);

  console.log('📁 File size:', bytes.length, 'bytes');
  console.log('🎭 MIME type:', mimeType);
  console.log('🚀 Calling Gemini API...');

  const prompt = `You are a strict verifier for solid waste reporting. Determine if the image clearly depicts solid waste/trash/litter/garbage/rubbish or dumping. 
Return ONLY strict JSON in this schema and nothing else:
{"isWaste": true|false, "score": 0..1, "labels": string[], "reason": string}
Guidelines:
- isWaste = true if the main subject is waste/litter/garbage/dump (bags, bins overflowing, scattered plastic, bottles, wrappers, construction debris, etc.).
- isWaste = false for landscapes, people, food on plates, clean bins without visible trash overflow, animals, cars, generic objects, or unrelated scenes.
- score reflects confidence that the image shows waste (not quality of the image).`;

  try {
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          data: bytes.toString('base64'),
          mimeType,
        },
      },
    ]);

    console.log('📥 Gemini response received');
    const text = result?.response?.text?.() || '';
    console.log('📝 Raw response:', text);
    const parsed = parseJsonSafe(text);
    console.log('🔍 Parsed JSON:', parsed);

    if (!parsed || typeof parsed.isWaste !== 'boolean') {
      // Fallback: be safe and reject with low score if parsing failed
      return { isWaste: false, score: 0.0, reason: 'Unparseable verifier response' };
    }

    const score = typeof parsed.score === 'number' ? Math.max(0, Math.min(1, parsed.score)) : (parsed.isWaste ? 0.6 : 0.4);
    const labels = Array.isArray(parsed.labels) ? parsed.labels.slice(0, 10) : [];
    const reason = typeof parsed.reason === 'string' ? parsed.reason : undefined;

    return { isWaste: !!parsed.isWaste, score, labels, reason };
  } catch (err) {
    const msg = err?.message || String(err);
    console.error('💥 Gemini verification error:', msg);

    // If API is disabled on the project (403 SERVICE_DISABLED), treat as soft-disable
    const serviceDisabled = msg.includes('SERVICE_DISABLED') || msg.includes('403 Forbidden');

    if (serviceDisabled) {
      console.warn('Generative Language API disabled for this project. Treating verification as disabled.');
      return { isWaste: true, score: 1.0, reason: 'Verification disabled (API not enabled)' };
    }

    if (!strictMode) {
      console.warn('Non-strict mode: allowing report despite verifier error');
      return { isWaste: true, score: 0.7, reason: 'Verifier error (non-strict mode)' };
    }

    // Re-throw to let controller handle and reject in strict mode
    throw err;
  }
}

module.exports = { verifyWaste };
