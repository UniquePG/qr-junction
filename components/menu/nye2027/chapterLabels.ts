/** Map real category names → creative NYE chapter titles. Keep real name visible beside. */
const RULES: Array<{ match: RegExp; chapter: string }> = [
  { match: /welcome|mocktail|cocktail|drink|beverage|bar|juice|lassi|shake/i, chapter: "The First Toast" },
  { match: /starter|appetizer|soup|salad|chaat|small plate|snack/i, chapter: "Opening Act" },
  { match: /main|entree|entrée|curry|biryani|thali|grill|tandoor|rice|noodle|pasta|pizza|burger/i, chapter: "The Grand Feast" },
  { match: /dessert|sweet|cake|ice.?cream|pastry|mithai/i, chapter: "Sweet Endings" },
  { match: /combo|platter|party|share|special|celebration|feast/i, chapter: "Celebration Specials" },
  { match: /elixir|spirit|wine|champagne|beer/i, chapter: "Midnight Elixirs" },
];

export function chapterTitleFor(categoryName: string, index: number) {
  const name = categoryName.trim();
  for (const rule of RULES) {
    if (rule.match.test(name)) return rule.chapter;
  }
  const fallback = [
    "The First Toast",
    "Opening Act",
    "The Grand Feast",
    "Sweet Endings",
    "Midnight Elixirs",
    "Celebration Specials",
  ];
  return fallback[index % fallback.length]!;
}
