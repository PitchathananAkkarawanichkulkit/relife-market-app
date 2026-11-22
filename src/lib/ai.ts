import dns from "node:dns";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ลดปัญหา fetch failed จากเครือข่าย IPv6 บน Windows/มหาวิทยาลัย
dns.setDefaultResultOrder("ipv4first");

export interface ProductAnalysisResult {
  title: string;
  description: string;
  suggestedCategory: string;
}

export interface AnalyzeImageResponse {
  parsedData: ProductAnalysisResult | null;
  rawText: string;
  modelUsed: string;
}

const DEFAULT_CATEGORIES = [
  "หนังสือ",
  "เครื่องแต่งกาย",
  "เครื่องใช้ไฟฟ้า",
  "อุปกรณ์หอพัก",
  "อุปกรณ์การเรียน",
  "อื่นๆ",
];

// โมเดลสำรองกรณีดึงรายการจาก ListModels API ไม่ได้
const FALLBACK_MODELS = [
  "gemini-3.8-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.8-pro",
  "gemini-2.5-flash-lite",
  "gemini-2.5-pro",
];

const MODEL_REQUEST_TIMEOUT_MS = 15000;
const MODELS_CACHE_TTL_MS = 10 * 60 * 1000;

let cachedModels: { names: string[]; fetchedAt: number } | null = null;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในระบบ");
  }
  return apiKey;
}

/**
 * ดึงรายชื่อโมเดลที่รองรับ generateContent จาก Gemini API จริง (พร้อม Cache 10 นาที)
 */
async function fetchAvailableGenerateModels(apiKey: string): Promise<string[]> {
  if (
    cachedModels &&
    Date.now() - cachedModels.fetchedAt < MODELS_CACHE_TTL_MS
  ) {
    return cachedModels.names;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return [];

    const data = (await res.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
      }>;
    };

    const names = (data.models || [])
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          m.name.includes("gemini") &&
          !m.name.includes("embedding") &&
          !m.name.includes("tts") &&
          !m.name.includes("image-generation")
      )
      .map((m) => m.name!.replace(/^models\//, ""));

    // จัดลำดับให้รุ่น flash-lite / flash รุ่นใหม่ขึ้นก่อนเพื่อความเร็ว
    const score = (name: string) => {
      let s = 0;
      if (name.includes("flash-lite")) s += 40;
      else if (name.includes("flash")) s += 30;
      else if (name.includes("pro")) s += 15;
      if (name.includes("3.")) s += 20;
      else if (name.includes("2.5")) s += 10;
      if (name.includes("exp") || name.includes("preview")) s -= 5;
      return s;
    };

    names.sort((a, b) => score(b) - score(a));

    if (names.length > 0) {
      cachedModels = { names, fetchedAt: Date.now() };
      console.info("[AI] Available Gemini models:", names.slice(0, 6).join(", "));
    }
    return names;
  } catch {
    return [];
  }
}

async function getModelCandidates(apiKey: string): Promise<string[]> {
  const envModel = process.env.GEMINI_MODEL?.trim();
  const discovered = await fetchAvailableGenerateModels(apiKey);
  const combined = [
    ...(envModel ? [envModel] : []),
    ...discovered,
    ...FALLBACK_MODELS,
  ];
  return Array.from(new Set(combined)).slice(0, 6);
}

function isRetryableOrTransientError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("[503") ||
    msg.includes("503 ") ||
    msg.includes("[500") ||
    msg.includes("[502") ||
    msg.includes("[504") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("[429") ||
    msg.includes("429 ") ||
    msg.includes("quota") ||
    msg.includes("fetch failed") ||
    msg.includes("abort") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout") ||
    msg.includes("timeout") ||
    msg.includes("socket")
  );
}

function isModelUnavailableError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("[404") ||
    msg.includes("404 ") ||
    msg.includes("no longer available") ||
    msg.includes("not found") ||
    msg.includes("not supported")
  );
}

/**
 * แปลงข้อความตอบกลับจาก AI ให้เป็น JSON Object อย่างปลอดภัย
 */
function parseAiJson(rawText: string): ProductAnalysisResult | null {
  try {
    const cleaned = rawText
      .replace(/```json/gi, "")
      .replace(/```/gi, "")
      .trim();

    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    const jsonSlice =
      firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace
        ? cleaned.slice(firstBrace, lastBrace + 1)
        : cleaned;

    const parsed = JSON.parse(jsonSlice) as Partial<ProductAnalysisResult>;
    if (!parsed || typeof parsed !== "object") return null;

    return {
      title: typeof parsed.title === "string" ? parsed.title.trim() : "",
      description:
        typeof parsed.description === "string" ? parsed.description.trim() : "",
      suggestedCategory:
        typeof parsed.suggestedCategory === "string"
          ? parsed.suggestedCategory.trim()
          : "",
    };
  } catch {
    return null;
  }
}

/**
 * วิเคราะห์รูปภาพสินค้ามือสองด้วย Gemini AI พร้อม Timeout และสลับโมเดลสำรองอัตโนมัติ
 */
export async function analyzeProductImage(
  base64Image: string,
  mimeType: string,
  availableCategories?: string[]
): Promise<AnalyzeImageResponse> {
  const apiKey = getApiKey();
  const genAI = new GoogleGenerativeAI(apiKey);
  const candidates = await getModelCandidates(apiKey);

  const categoryList =
    availableCategories && availableCategories.length > 0
      ? availableCategories
      : DEFAULT_CATEGORIES;

  const prompt = `
คุณคือผู้เชี่ยวชาญด้านการขายสินค้ามือสองในตลาดระดับมหาวิทยาลัย
วิเคราะห์ภาพนี้และสร้างข้อมูลสินค้าในรูปแบบ JSON เท่านั้น โดยมีโครงสร้างดังนี้:
{
  "title": "ชื่อสินค้าภาษาไทยที่กระชับและดึงดูดความสนใจ",
  "description": "คำอธิบายรายละเอียดสินค้า สภาพ สี และจุดเด่น เป็นภาษาไทย",
  "suggestedCategory": "เลือก 1 หมวดหมู่ที่ตรงที่สุดจากรายการนี้เท่านั้น: ${categoryList.join(", ")}"
}
ห้ามตอบกลับด้วยข้อความอื่นนอกจาก JSON Object
  `.trim();

  const payload = [
    prompt,
    {
      inlineData: {
        data: base64Image,
        mimeType,
      },
    },
  ];

  let lastError: unknown = null;

  for (const modelName of candidates) {
    try {
      console.info(`[AI] Trying Gemini model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const aiResult = await model.generateContent(payload, {
        timeout: MODEL_REQUEST_TIMEOUT_MS,
      });
      const rawText = aiResult.response.text();
      const parsedData = parseAiJson(rawText);
      console.info(`[AI] Success with model: ${modelName}`);
      return { parsedData, rawText, modelUsed: modelName };
    } catch (err) {
      lastError = err;
      const cause =
        err instanceof Error && "cause" in err
          ? (err as Error & { cause?: unknown }).cause
          : undefined;
      console.warn(
        `[AI] Model ${modelName} failed:`,
        err instanceof Error ? err.message : err,
        cause ?? ""
      );

      if (isModelUnavailableError(err) || isRetryableOrTransientError(err)) {
        // สลับไปลองโมเดลถัดไปทันที ไม่เสียเวลารอนาน
        continue;
      }

      // Error ที่ไม่เกี่ยวกับโมเดล/เครือข่าย (เช่น API Key ผิด) หยุดทันที
      throw err;
    }
  }

  if (isRetryableOrTransientError(lastError)) {
    throw new Error(
      "ขณะนี้เซิร์ฟเวอร์ Gemini AI มีผู้ใช้งานจำนวนมากหรือตอบสนองช้าชั่วคราว กรุณาลองอัปโหลดใหม่อีกครั้งในอีกสักครู่"
    );
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("ไม่สามารถเชื่อมต่อ Gemini AI ได้ในขณะนี้");
}
