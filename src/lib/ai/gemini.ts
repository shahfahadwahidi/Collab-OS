import { z } from "zod";

type GeminiSchema = Record<string, unknown>;
type CacheEntry = { expiresAt: number; value: unknown };
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000;

class GeminiError extends Error { constructor(message: string, readonly code: "configuration" | "rate_limit" | "upstream" | "invalid_output") { super(message); this.name = "GeminiError"; } }

function getConfig() { const apiKey = process.env.GEMINI_API_KEY; if (!apiKey) throw new GeminiError("Gemini is not configured on the server.", "configuration"); return { apiKey, model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash", timeoutMs: Number(process.env.GEMINI_TIMEOUT_MS ?? 20000) }; }
function keyFor(model: string, prompt: string) { let hash = 2166136261; for (const char of `${model}:${prompt}`) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); } return `gemini:${hash >>> 0}`; }

export async function generateStructured<T>(options: { prompt: string; schema: GeminiSchema; output: z.ZodType<T>; maxOutputTokens?: number; cache?: boolean }): Promise<T> {
  const config = getConfig(); const key = keyFor(config.model, options.prompt); const cached = options.cache !== false ? cache.get(key) : undefined;
  if (cached && cached.expiresAt > Date.now()) return options.output.parse(cached.value);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
      const response = await fetch(endpoint, { method: "POST", signal: controller.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: options.prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: options.maxOutputTokens ?? 1800, responseMimeType: "application/json", responseJsonSchema: options.schema } }) });
      if (response.status === 429) { lastError = new GeminiError("Gemini rate limit reached. Try again shortly.", "rate_limit"); await response.arrayBuffer(); await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1))); continue; }
      if (!response.ok) { lastError = new GeminiError(`Gemini request failed with status ${response.status}.`, "upstream"); await response.arrayBuffer(); if (response.status >= 500) continue; break; }
      const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join(""); if (!text) throw new GeminiError("Gemini returned no structured content.", "invalid_output");
      let parsed: unknown; try { parsed = JSON.parse(text); } catch { throw new GeminiError("Gemini returned invalid JSON.", "invalid_output"); }
      const result = options.output.safeParse(parsed); if (!result.success) throw new GeminiError("Gemini output did not match the expected schema.", "invalid_output");
      if (options.cache !== false) cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value: result.data });
      return result.data;
    } catch (error) { lastError = error instanceof GeminiError ? error : new GeminiError(error instanceof Error && error.name === "AbortError" ? "Gemini request timed out." : "Gemini request could not be completed.", "upstream"); if (error instanceof GeminiError && error.code === "invalid_output") break; }
    finally { clearTimeout(timeout); }
  }
  throw lastError instanceof GeminiError ? lastError : new GeminiError("Gemini request could not be completed.", "upstream");
}

export { GeminiError };
