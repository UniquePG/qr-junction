import { callLLM } from "@/lib/ai";
import { languageInstruction } from "@/lib/reviews/languages";

export type ReviewScope = "dish" | "overall";

export type SuggestionPack = {
  suggestions: string[];
  chips: string[];
  ai: boolean;
};

type Band = "low" | "mid" | "high";

function band(rating: number): Band {
  if (rating <= 2) return "low";
  if (rating === 3) return "mid";
  return "high";
}

const FALLBACKS: Record<string, Record<Band, SuggestionPack>> = {
  en: {
    low: {
      suggestions: [
        "The dish needed more flavour and felt under-seasoned.",
        "It arrived late and was not as fresh as I expected.",
        "Portion was small for the price, and it was lukewarm.",
        "I would skip this next time. The taste did not match the menu.",
      ],
      chips: ["Bland", "Cold", "Slow", "Price"],
      ai: false,
    },
    mid: {
      suggestions: [
        "It was decent, though the flavour could be a little brighter.",
        "Good enough for a quick bite, nothing I would specially return for.",
        "Nice presentation, but the taste sat in the middle for me.",
        "Comfortable meal. A pinch more spice would have lifted it.",
      ],
      chips: ["Okay", "Mild", "Average", "Could be better"],
      ai: false,
    },
    high: {
      suggestions: [
        "Beautiful flavour, and I would order this again without thinking.",
        "Fresh, well seasoned, and exactly what I hoped for.",
        "A standout plate. The balance of spice and texture was lovely.",
        "Generous, hot, and honestly one of the best things on the menu.",
      ],
      chips: ["Flavour", "Fresh", "Generous", "Would reorder"],
      ai: false,
    },
  },
  hi: {
    low: {
      suggestions: [
        "स्वाद फीका था और खाना उम्मीद से कम गर्म था।",
        "देर से आया और मसाला संतुलित नहीं लगा।",
        "कीमत के हिसाब से मात्रा कम और स्वाद सादा था।",
        "अगली बार यह डिश नहीं लूँगा, अनुभव अच्छा नहीं रहा।",
      ],
      chips: ["फीका", "ठंडा", "देर", "महँगा"],
      ai: false,
    },
    mid: {
      suggestions: [
        "ठीक-ठाक था, स्वाद थोड़ा और बेहतर हो सकता था।",
        "खाने लायक था, पर यादगार नहीं लगा।",
        "प्रस्तुति अच्छी थी, स्वाद औसत रहा।",
        "आरामदायक मील था, थोड़ा और मसाला अच्छा रहता।",
      ],
      chips: ["ठीक", "औसत", "हल्का", "सुधार"],
      ai: false,
    },
    high: {
      suggestions: [
        "स्वाद शानदार था, फिर से ज़रूर मँगवाऊँगा।",
        "ताज़ा, गरम और मसाला बिल्कुल संतुलित था।",
        "मेनू की सबसे अच्छी डिश में से एक लगी।",
        "मात्रा अच्छी थी और हर निवाला मज़ेदार था।",
      ],
      chips: ["स्वादिष्ट", "ताज़ा", "भरपूर", "दोबारा"],
      ai: false,
    },
  },
  hinglish: {
    low: {
      suggestions: [
        "Taste thoda bland tha aur food garam nahi aaya.",
        "Late aaya aur flavour expect jitna nahi tha.",
        "Price ke hisaab se quantity kam lagi.",
        "Next time yeh dish skip karunga, experience average se neeche raha.",
      ],
      chips: ["Bland", "Thanda", "Late", "Price"],
      ai: false,
    },
    mid: {
      suggestions: [
        "Theek tha, thoda aur taste hota toh better.",
        "Khaane layak tha, par special nahi laga.",
        "Look achha tha, taste average raha.",
        "Comfort food tha, spice thodi aur honi chahiye thi.",
      ],
      chips: ["Theek", "Average", "Mild", "Better ho sakta"],
      ai: false,
    },
    high: {
      suggestions: [
        "Flavour zabardast tha, dobara zaroor order karunga.",
        "Fresh, garam aur masala bilkul balanced tha.",
        "Menu ki best dishes mein se ek lagi.",
        "Quantity achhi thi aur har bite mast tha.",
      ],
      chips: ["Mast", "Fresh", "Bharpoor", "Dobara"],
      ai: false,
    },
  },
};

const OVERALL_FALLBACKS: Record<string, Record<Band, SuggestionPack>> = {
  en: {
    low: {
      suggestions: [
        "The wait was long and the service felt rushed once food arrived.",
        "The table experience did not match the welcome we got.",
        "Food and service both felt inconsistent on this visit.",
        "I left a bit disappointed. Cleanliness and timing need attention.",
      ],
      chips: ["Wait", "Service", "Inconsistent", "Cleanliness"],
      ai: false,
    },
    mid: {
      suggestions: [
        "A pleasant visit overall, with a few small things to tighten.",
        "Food was fine and the staff were polite, just not memorable.",
        "Comfortable place. Service could be a little quicker.",
        "Good enough for a casual meal. Ambience was the nicer part.",
      ],
      chips: ["Pleasant", "Polite", "Casual", "Ambience"],
      ai: false,
    },
    high: {
      suggestions: [
        "Warm service, tasty food, and a visit I would happily repeat.",
        "The team looked after the table and the meal felt effortless.",
        "Loved the atmosphere and how smoothly the order moved.",
        "A proper treat. Food, pace, and hospitality all landed well.",
      ],
      chips: ["Hospitality", "Atmosphere", "Smooth", "Would return"],
      ai: false,
    },
  },
  hi: {
    low: {
      suggestions: [
        "इंतज़ार लंबा रहा और सेवा जल्दबाज़ी में लगी।",
        "मेज़ का अनुभव स्वागत जितना अच्छा नहीं रहा।",
        "खाना और सेवा दोनों असमान लगे।",
        "निराश होकर निकला। सफाई और समय पर ध्यान चाहिए।",
      ],
      chips: ["इंतज़ार", "सेवा", "असमान", "सफाई"],
      ai: false,
    },
    mid: {
      suggestions: [
        "कुल मिलाकर ठीक रहा, कुछ छोटी बातें सुधर सकती हैं।",
        "खाना ठीक था और स्टाफ विनम्र था, खास नहीं लगा।",
        "आरामदायक जगह है, सेवा थोड़ी तेज़ हो सकती है।",
        "आकस्मिक भोजन के लिए अच्छा। माहौल बेहतर हिस्सा था।",
      ],
      chips: ["ठीक", "विनम्र", "माहौल", "सामान्य"],
      ai: false,
    },
    high: {
      suggestions: [
        "सेवा गर्मजोशी भरी थी और खाना स्वादिष्ट, फिर आऊँगा।",
        "टीम ने मेज़ का ख्याल रखा और भोजन सहज लगा।",
        "माहौल पसंद आया और ऑर्डर आसानी से चला।",
        "खाना, रफ्तार और मेहमाननवाज़ी तीनों अच्छे रहे।",
      ],
      chips: ["मेहमाननवाज़ी", "माहौल", "सहज", "फिर आऊँगा"],
      ai: false,
    },
  },
  hinglish: {
    low: {
      suggestions: [
        "Wait lamba tha aur service jaldi-jaldi mein lagi.",
        "Table experience welcome jitna warm nahi raha.",
        "Food aur service dono inconsistent lage.",
        "Thoda disappoint hoke nikla. Cleanliness aur timing improve honi chahiye.",
      ],
      chips: ["Wait", "Service", "Inconsistent", "Cleanliness"],
      ai: false,
    },
    mid: {
      suggestions: [
        "Overall theek raha, kuch chhoti cheezein better ho sakti hain.",
        "Food fine tha aur staff polite, par memorable nahi.",
        "Comfortable jagah hai, service thodi fast ho sakti hai.",
        "Casual meal ke liye achha. Ambience better part tha.",
      ],
      chips: ["Theek", "Polite", "Ambience", "Casual"],
      ai: false,
    },
    high: {
      suggestions: [
        "Service warm thi, food tasty, aur main dobara aaunga.",
        "Team ne table ka khayal rakha aur meal smooth raha.",
        "Atmosphere pasand aaya aur order easily chala.",
        "Food, pace aur hospitality teeno mast the.",
      ],
      chips: ["Hospitality", "Atmosphere", "Smooth", "Dobara"],
      ai: false,
    },
  },
};

export function fallbackSuggestions(scope: ReviewScope, rating: number, language: string): SuggestionPack {
  const table = scope === "overall" ? OVERALL_FALLBACKS : FALLBACKS;
  const lang = table[language] || table.en;
  return lang[band(rating)] || table.en[band(rating)];
}

function cleanList(value: unknown, limit: number) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.replace(/\s+/g, " ").trim() : ""))
    .filter((item) => item.length > 0 && item.length <= 180)
    .slice(0, limit);
}

export async function generateMenuReviewSuggestions(input: {
  scope: ReviewScope;
  rating: number;
  language: string;
  restaurantName: string;
  itemName?: string | null;
  variantLabel?: string | null;
}): Promise<SuggestionPack> {
  const fallback = fallbackSuggestions(input.scope, input.rating, input.language);
  const subject =
    input.scope === "dish"
      ? `the dish "${input.itemName || "this dish"}"${input.variantLabel ? ` (${input.variantLabel})` : ""}`
      : `the overall dining experience at "${input.restaurantName}" covering food, service, ambience, and the order`;
  const tone =
    input.rating <= 2
      ? "honest and specific about what disappointed them, without abuse"
      : input.rating === 3
        ? "balanced, polite, and specific"
        : "warm, specific, and enthusiastic";

  const prompt = `Write quick review phrases a real customer might tap.
Restaurant: "${input.restaurantName}"
Subject: ${subject}
Star rating: ${input.rating} out of 5
Language: ${languageInstruction(input.language)}
Tone: ${tone}

Return JSON only:
{"suggestions":["four short first-person phrases, 8 to 18 words"],"chips":["four very short aspect labels"]}
No hashtags, no emoji, no quotes around the phrases, no markdown.`;

  try {
    const raw = await callLLM(prompt, true);
    let clean = raw.trim();
    if (clean.startsWith("```")) clean = clean.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(clean) as { suggestions?: unknown; chips?: unknown };
    const suggestions = cleanList(parsed.suggestions, 4);
    const chips = cleanList(parsed.chips, 4);
    if (suggestions.length < 3) return fallback;
    return { suggestions, chips: chips.length ? chips : fallback.chips, ai: true };
  } catch (error) {
    console.error("Review suggestion fallback:", error);
    return fallback;
  }
}

export function classifyDishSentiment(rating: number) {
  if (rating >= 4) return "Positive";
  if (rating === 3) return "Neutral";
  return "Negative";
}

export async function analyzeExperienceReview(input: {
  restaurantName: string;
  rating: number;
  feedback: string;
  suggestions: string[];
}) {
  const fallback = {
    sentiment: classifyDishSentiment(input.rating),
    category: input.rating >= 4 ? "Experience" : "Service",
    urgency: input.rating <= 2 ? "Medium" : "Low",
    aiReply:
      input.rating >= 4
        ? "Thank you for visiting. We are glad the meal felt good, and we would love to host you again."
        : "Thank you for telling us. We are sorry this visit fell short and the team will look into it.",
    aiAnalysis: { recommendations: ["Read the note with the team before the next service."] },
  };
  const prompt = `Analyze this restaurant visit review for "${input.restaurantName}".
Rating: ${input.rating}/5
Selected phrases: ${input.suggestions.join(" | ") || "none"}
Guest note: ${input.feedback || "none"}

Return JSON only:
{"sentiment":"Positive|Neutral|Negative","category":"Food|Service|Ambience|Wait time|Value|Experience","urgency":"Low|Medium|High","aiReply":"short owner reply","recommendations":["one practical action"]}
High urgency only for safety, hygiene, billing fraud, or severe rudeness.`;
  try {
    const raw = await callLLM(prompt, true);
    let clean = raw.trim();
    if (clean.startsWith("```")) clean = clean.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(clean) as {
      sentiment?: string;
      category?: string;
      urgency?: string;
      aiReply?: string;
      recommendations?: unknown;
    };
    return {
      sentiment: parsed.sentiment || fallback.sentiment,
      category: parsed.category || fallback.category,
      urgency: parsed.urgency || fallback.urgency,
      aiReply: parsed.aiReply || fallback.aiReply,
      aiAnalysis: {
        recommendations: cleanList(parsed.recommendations, 2).length
          ? cleanList(parsed.recommendations, 2)
          : fallback.aiAnalysis.recommendations,
      },
    };
  } catch (error) {
    console.error("Experience analysis fallback:", error);
    return fallback;
  }
}

export type ReviewInsight = {
  generatedAt: string;
  executiveSummary: string;
  strongAreas: string[];
  attentionAreas: string[];
  foodRecommendations: string[];
  serviceRecommendations: string[];
};

export async function generateRestaurantReviewInsights(input: {
  restaurantName: string;
  experience: Array<{ rating: number; feedback: string; sentiment?: string | null }>;
  dishes: Array<{ name: string; ratingAvg: number | null; ratingCount: number; notes: string[] }>;
}): Promise<ReviewInsight> {
  const empty: ReviewInsight = {
    generatedAt: new Date().toISOString(),
    executiveSummary: "Not enough guest reviews yet. A few more ratings will make this picture useful.",
    strongAreas: ["Collect a few more served-order ratings to see what guests praise."],
    attentionAreas: ["No repeated complaints yet."],
    foodRecommendations: ["Ask the kitchen to note the first dishes guests rate below 3 stars."],
    serviceRecommendations: ["Keep an eye on wait-time comments as more visits come in."],
  };
  if (input.experience.length + input.dishes.reduce((sum, dish) => sum + dish.notes.length, 0) < 1) {
    return empty;
  }
  const prompt = `You advise the owner of "${input.restaurantName}".
Experience reviews: ${JSON.stringify(input.experience.slice(0, 20))}
Dish ratings: ${JSON.stringify(input.dishes.slice(0, 12))}

Return JSON only:
{"executiveSummary":"2 sentences","strongAreas":["3 things guests like"],"attentionAreas":["3 things to watch"],"foodRecommendations":["3 food actions"],"serviceRecommendations":["3 service actions"]}`;
  try {
    const raw = await callLLM(prompt, true);
    let clean = raw.trim();
    if (clean.startsWith("```")) clean = clean.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(clean) as Partial<ReviewInsight>;
    return {
      generatedAt: new Date().toISOString(),
      executiveSummary: parsed.executiveSummary || empty.executiveSummary,
      strongAreas: cleanList(parsed.strongAreas, 3).length ? cleanList(parsed.strongAreas, 3) : empty.strongAreas,
      attentionAreas: cleanList(parsed.attentionAreas, 3).length ? cleanList(parsed.attentionAreas, 3) : empty.attentionAreas,
      foodRecommendations: cleanList(parsed.foodRecommendations, 3).length
        ? cleanList(parsed.foodRecommendations, 3)
        : empty.foodRecommendations,
      serviceRecommendations: cleanList(parsed.serviceRecommendations, 3).length
        ? cleanList(parsed.serviceRecommendations, 3)
        : empty.serviceRecommendations,
    };
  } catch (error) {
    console.error("Review insights fallback:", error);
    return empty;
  }
}
