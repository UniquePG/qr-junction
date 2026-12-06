import { callLLM } from "@/lib/ai";
import type { AiCandidate, CatalogItem } from "./types";
import { SUGGESTION_AI_CANDIDATE_LIMIT, SUGGESTION_CONFIDENCE_FLOOR } from "./types";
import { catalogCompactForPrompt } from "./catalog";

function cleanJson(text: string) {
  return text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
}

export async function suggestForItem(input: {
  sourceItem: CatalogItem;
  catalog: CatalogItem[];
  blacklistIds: number[];
}): Promise<{ candidates: AiCandidate[]; provider?: string; model?: string }> {
  const blocked = new Set([input.sourceItem.id, ...input.blacklistIds]);
  const eligible = catalogCompactForPrompt(input.catalog, input.sourceItem.id).filter(
    (item) => !blocked.has(item.id),
  );
  if (!eligible.length) return { candidates: [] };

  const prompt = `You suggest complementary dishes for a restaurant digital menu (like Zomato/Swiggy "pairs well with").

SOURCE DISH:
${JSON.stringify({
  id: input.sourceItem.id,
  name: input.sourceItem.name,
  category: input.sourceItem.category,
  description: input.sourceItem.description,
  veg: input.sourceItem.isVeg,
  nonVeg: input.sourceItem.isNonVeg,
  tags: input.sourceItem.tags,
  price: input.sourceItem.price,
})}

CATALOG (ONLY suggest from these ids):
${JSON.stringify(eligible)}

Rules:
- Return ONLY dishes that truly complement the source (bread with curry, drink with snack, side with main, dessert after heavy meal, etc.).
- Never invent ids. Every id MUST appear in CATALOG.
- Prefer different categories when it makes sense.
- Respect diet: do not suggest clearly non-veg with a veg-only source unless it is a shared side/drink that is veg.
- confidence is 0 to 1. Only include items you are highly confident about (>= ${SUGGESTION_CONFIDENCE_FLOOR}).
- Max ${SUGGESTION_AI_CANDIDATE_LIMIT} items, sorted by confidence desc.
- reason: short guest-facing phrase (under 60 chars), e.g. "Soft butter naan with gravy".

Respond JSON only:
{"suggestions":[{"id":123,"confidence":0.92,"reason":"..."}]}`;

  try {
    const raw = await callLLM(prompt, true);
    const parsed = JSON.parse(cleanJson(raw)) as {
      suggestions?: Array<{ id?: unknown; confidence?: unknown; reason?: unknown }>;
    };
    const allowed = new Set(eligible.map((item) => item.id));
    const candidates: AiCandidate[] = [];
    const seen = new Set<number>();
    for (const row of parsed.suggestions || []) {
      const id = typeof row.id === "number" ? row.id : Number(row.id);
      const confidence = typeof row.confidence === "number" ? row.confidence : Number(row.confidence);
      const reason = typeof row.reason === "string" ? row.reason.trim().slice(0, 80) : "";
      if (!Number.isInteger(id) || !allowed.has(id) || blocked.has(id) || seen.has(id)) continue;
      if (!Number.isFinite(confidence) || confidence < SUGGESTION_CONFIDENCE_FLOOR) continue;
      seen.add(id);
      candidates.push({
        id,
        confidence: Math.min(1, confidence),
        reason: reason || "Pairs well with this dish",
      });
      if (candidates.length >= SUGGESTION_AI_CANDIDATE_LIMIT) break;
    }
    candidates.sort((a, b) => b.confidence - a.confidence);
    return { candidates };
  } catch {
    return { candidates: [] };
  }
}
