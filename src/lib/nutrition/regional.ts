import type { FoodItem, MealSlotKey } from "./foods";

export const CUISINE_STYLES = [
  "indian",
  "american",
  "mediterranean",
  "east_asian",
  "middle_eastern",
  "european",
  "latin_american",
  "mixed_global",
] as const;

export type CuisineStyle = (typeof CUISINE_STYLES)[number];

export const CUISINE_LABELS: Record<CuisineStyle, string> = {
  indian: "Indian",
  american: "American",
  mediterranean: "Mediterranean",
  east_asian: "East Asian",
  middle_eastern: "Middle Eastern",
  european: "European",
  latin_american: "Latin American",
  mixed_global: "Mixed / Global",
};

/**
 * International staple foods derived from USDA FoodData Central typical values.
 * Clearly labeled as estimates; INR costs are indicative equivalents for budget mode.
 */
export const INTERNATIONAL_FOODS: readonly FoodItem[] = [
  {
    slug: "whole-wheat-toast",
    name: "Whole Wheat Toast",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["gluten"],
    servingGrams: 70,
    unitLabel: "2 thick slices",
    kcal: 185,
    proteinG: 8,
    carbsG: 34,
    fatG: 2,
    estimatedCostInr: 12,
    isBudgetFriendly: true,
    prepNote: "Toast lightly; pair with eggs, peanut butter, or hummus.",
    slotHints: ["breakfast", "morning_snack"],
  },
  {
    slug: "greek-yogurt-plain",
    name: "Plain Greek Yogurt (Low-Fat)",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegetarian",
    allergens: ["dairy"],
    servingGrams: 170,
    unitLabel: "170g cup",
    kcal: 124,
    proteinG: 17,
    carbsG: 6,
    fatG: 3,
    estimatedCostInr: 35,
    isBudgetFriendly: false,
    prepNote: "Top with banana, berries, or oats for high-protein snack.",
    slotHints: ["breakfast", "morning_snack", "evening_snack"],
  },
  {
    slug: "turkey-breast",
    name: "Grilled Turkey Breast",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "non_vegetarian",
    allergens: [],
    servingGrams: 140,
    unitLabel: "140g cooked",
    kcal: 205,
    proteinG: 41,
    carbsG: 0,
    fatG: 3,
    estimatedCostInr: 75,
    isBudgetFriendly: false,
    prepNote: "Grill or pan-sear with black pepper and herbs.",
    slotHints: ["lunch", "dinner"],
  },
  {
    slug: "sweet-potato",
    name: "Baked / Boiled Sweet Potato",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: [],
    servingGrams: 180,
    unitLabel: "1 medium (180g)",
    kcal: 162,
    proteinG: 3,
    carbsG: 37,
    fatG: 0,
    estimatedCostInr: 15,
    isBudgetFriendly: true,
    prepNote: "Roast, bake, or steam as steady pre/post-training carbs.",
    slotHints: ["lunch", "dinner", "evening_snack"],
  },
  {
    slug: "steamed-broccoli-greens",
    name: "Steamed Broccoli & Mixed Greens",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: [],
    servingGrams: 150,
    unitLabel: "150g bowl",
    kcal: 55,
    proteinG: 4,
    carbsG: 10,
    fatG: 0,
    estimatedCostInr: 20,
    isBudgetFriendly: true,
    prepNote: "Steam lightly with pinch of salt and lemon.",
    slotHints: ["lunch", "dinner"],
  },
  {
    slug: "grilled-salmon",
    name: "Grilled Salmon Fillet",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "non_vegetarian",
    allergens: ["fish"],
    servingGrams: 130,
    unitLabel: "130g cooked",
    kcal: 267,
    proteinG: 29,
    carbsG: 0,
    fatG: 16,
    estimatedCostInr: 110,
    isBudgetFriendly: false,
    prepNote: "Bake or pan-sear with lemon and herbs.",
    slotHints: ["dinner", "lunch"],
  },
  {
    slug: "tofu-firm",
    name: "Firm Tofu / Edamame",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["soy"],
    servingGrams: 150,
    unitLabel: "150g cooked",
    kcal: 145,
    proteinG: 17,
    carbsG: 4,
    fatG: 8,
    estimatedCostInr: 28,
    isBudgetFriendly: true,
    prepNote: "Press lightly and pan-sear with garlic, ginger, or soy sauce.",
    slotHints: ["lunch", "dinner", "evening_snack"],
  },
  {
    slug: "hummus-chickpeas",
    name: "Chickpeas / Hummus Bowl",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["sesame"],
    servingGrams: 120,
    unitLabel: "120g cooked",
    kcal: 196,
    proteinG: 10,
    carbsG: 27,
    fatG: 6,
    estimatedCostInr: 22,
    isBudgetFriendly: true,
    prepNote: "Blend with lemon/olive oil or toss warm with cucumber and tomato.",
    slotHints: ["morning_snack", "lunch", "evening_snack"],
  },
  {
    slug: "black-beans",
    name: "Cooked Black Beans",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: [],
    servingGrams: 150,
    unitLabel: "150g cooked",
    kcal: 198,
    proteinG: 13,
    carbsG: 35,
    fatG: 1,
    estimatedCostInr: 18,
    isBudgetFriendly: true,
    prepNote: "Season with cumin, lime, and tomato alongside rice or tortilla.",
    slotHints: ["lunch", "dinner"],
  },
  {
    slug: "whole-wheat-tortilla",
    name: "Whole Wheat Tortilla / Pita",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["gluten"],
    servingGrams: 65,
    unitLabel: "1 large wrap",
    kcal: 185,
    proteinG: 6,
    carbsG: 31,
    fatG: 4,
    estimatedCostInr: 15,
    isBudgetFriendly: true,
    prepNote: "Warm on skillet and wrap protein + crunchy greens.",
    slotHints: ["lunch", "dinner", "breakfast"],
  },
  {
    slug: "brown-rice-bowl",
    name: "Steamed Brown / Jasmine Rice",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: [],
    servingGrams: 180,
    unitLabel: "1 cup cooked",
    kcal: 215,
    proteinG: 5,
    carbsG: 45,
    fatG: 2,
    estimatedCostInr: 12,
    isBudgetFriendly: true,
    prepNote: "Batch-cook for easy lunches paired with beans, tofu, or chicken.",
    slotHints: ["lunch", "dinner"],
  },
  {
    slug: "peanut-butter-toast",
    name: "Natural Peanut Butter",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["peanuts"],
    servingGrams: 32,
    unitLabel: "2 tbsp (32g)",
    kcal: 190,
    proteinG: 8,
    carbsG: 7,
    fatG: 16,
    estimatedCostInr: 14,
    isBudgetFriendly: true,
    prepNote: "Spread on toast or stir into oatmeal.",
    slotHints: ["breakfast", "morning_snack", "evening_snack"],
  },
  {
    slug: "edamame-snack",
    name: "Steamed Edamame Pods",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: ["soy"],
    servingGrams: 120,
    unitLabel: "120g shelled",
    kcal: 146,
    proteinG: 14,
    carbsG: 11,
    fatG: 6,
    estimatedCostInr: 30,
    isBudgetFriendly: true,
    prepNote: "Steam 4 minutes with light sea salt.",
    slotHints: ["morning_snack", "evening_snack"],
  },
  {
    slug: "mixed-berries-cup",
    name: "Mixed Berries / Apple",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegan",
    allergens: [],
    servingGrams: 150,
    unitLabel: "1 cup (150g)",
    kcal: 78,
    proteinG: 1,
    carbsG: 19,
    fatG: 0,
    estimatedCostInr: 32,
    isBudgetFriendly: false,
    prepNote: "Pair with Greek yogurt or oats.",
    slotHints: ["morning_snack", "breakfast"],
  },
  {
    slug: "cottage-cheese-lowfat",
    name: "Low-Fat Cottage Cheese",
    sourceCitation: "USDA FDC typical estimate",
    dietType: "vegetarian",
    allergens: ["dairy"],
    servingGrams: 150,
    unitLabel: "150g bowl",
    kcal: 123,
    proteinG: 19,
    carbsG: 5,
    fatG: 3,
    estimatedCostInr: 35,
    isBudgetFriendly: true,
    prepNote: "Slow-digesting protein great as an evening snack.",
    slotHints: ["evening_snack", "morning_snack"],
  },
];

export interface RegionalMealSlotBlueprint {
  slot: MealSlotKey;
  picks: string[];
}

export function getRegionalMealBlueprints(
  cuisineStyle: CuisineStyle,
  dietType: "vegan" | "vegetarian" | "eggetarian" | "non_vegetarian",
): RegionalMealSlotBlueprint[] {
  const isNonVeg = dietType === "non_vegetarian";
  const isVeg = dietType === "vegetarian";
  const isEgg = dietType === "eggetarian";

  switch (cuisineStyle) {
    case "american":
      return [
        { slot: "breakfast", picks: ["rolled-oats", isEgg || isNonVeg ? "whole-eggs" : "greek-yogurt-plain", "mixed-berries-cup"] },
        { slot: "morning_snack", picks: ["greek-yogurt-plain", "peanut-butter-toast"] },
        { slot: "lunch", picks: ["sweet-potato", isNonVeg ? "turkey-breast" : isVeg ? "cottage-cheese-lowfat" : "tofu-firm", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["whey-protein", "whole-wheat-toast"] },
        { slot: "dinner", picks: ["brown-rice-bowl", isNonVeg ? "grilled-salmon" : isVeg ? "cottage-cheese-lowfat" : "black-beans", "steamed-broccoli-greens"] },
      ];
    case "mediterranean":
      return [
        { slot: "breakfast", picks: ["whole-wheat-toast", isEgg || isNonVeg ? "whole-eggs" : "hummus-chickpeas", "mixed-berries-cup"] },
        { slot: "morning_snack", picks: ["greek-yogurt-plain", "almonds"] },
        { slot: "lunch", picks: ["quinoa", isNonVeg ? "chicken-breast" : "hummus-chickpeas", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["hummus-chickpeas", "whole-wheat-tortilla"] },
        { slot: "dinner", picks: ["whole-wheat-tortilla", isNonVeg ? "grilled-salmon" : isVeg ? "cottage-cheese-lowfat" : "tofu-firm", "steamed-broccoli-greens"] },
      ];
    case "east_asian":
      return [
        { slot: "breakfast", picks: ["brown-rice-bowl", isEgg || isNonVeg ? "whole-eggs" : "tofu-firm", "banana"] },
        { slot: "morning_snack", picks: ["edamame-snack", "mixed-berries-cup"] },
        { slot: "lunch", picks: ["brown-rice-bowl", isNonVeg ? "chicken-breast" : "tofu-firm", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["edamame-snack", "sweet-potato"] },
        { slot: "dinner", picks: ["sweet-potato", isNonVeg ? "grilled-salmon" : "tofu-firm", "steamed-broccoli-greens"] },
      ];
    case "middle_eastern":
      return [
        { slot: "breakfast", picks: ["whole-wheat-tortilla", isEgg || isNonVeg ? "whole-eggs" : "hummus-chickpeas", "banana"] },
        { slot: "morning_snack", picks: ["greek-yogurt-plain", "almonds"] },
        { slot: "lunch", picks: ["brown-rice-bowl", isNonVeg ? "chicken-breast" : "hummus-chickpeas", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["hummus-chickpeas", "whole-wheat-toast"] },
        { slot: "dinner", picks: ["whole-wheat-tortilla", isNonVeg ? "turkey-breast" : isVeg ? "cottage-cheese-lowfat" : "hummus-chickpeas", "steamed-broccoli-greens"] },
      ];
    case "european":
      return [
        { slot: "breakfast", picks: ["rolled-oats", isEgg || isNonVeg ? "whole-eggs" : "greek-yogurt-plain", "mixed-berries-cup"] },
        { slot: "morning_snack", picks: ["cottage-cheese-lowfat", "whole-wheat-toast"] },
        { slot: "lunch", picks: ["whole-wheat-toast", isNonVeg ? "turkey-breast" : isVeg ? "cottage-cheese-lowfat" : "black-beans", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["greek-yogurt-plain", "almonds"] },
        { slot: "dinner", picks: ["sweet-potato", isNonVeg ? "grilled-salmon" : "tofu-firm", "steamed-broccoli-greens"] },
      ];
    case "latin_american":
      return [
        { slot: "breakfast", picks: ["whole-wheat-tortilla", isEgg || isNonVeg ? "whole-eggs" : "black-beans", "banana"] },
        { slot: "morning_snack", picks: ["peanut-butter-toast", "mixed-berries-cup"] },
        { slot: "lunch", picks: ["brown-rice-bowl", isNonVeg ? "chicken-breast" : "black-beans", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["black-beans", "sweet-potato"] },
        { slot: "dinner", picks: ["whole-wheat-tortilla", isNonVeg ? "turkey-breast" : isVeg ? "cottage-cheese-lowfat" : "black-beans", "steamed-broccoli-greens"] },
      ];
    case "mixed_global":
      return [
        { slot: "breakfast", picks: ["rolled-oats", isEgg || isNonVeg ? "whole-eggs" : "greek-yogurt-plain", "banana"] },
        { slot: "morning_snack", picks: ["almonds", "mixed-berries-cup"] },
        { slot: "lunch", picks: ["quinoa", isNonVeg ? "chicken-breast" : isVeg ? "paneer-low-fat" : "tofu-firm", "steamed-broccoli-greens"] },
        { slot: "evening_snack", picks: ["whey-protein", "peanut-butter-toast"] },
        { slot: "dinner", picks: ["sweet-potato", isNonVeg ? "grilled-salmon" : isVeg ? "cottage-cheese-lowfat" : "black-beans", "steamed-broccoli-greens"] },
      ];
    case "indian":
    default:
      return [
        { slot: "breakfast", picks: ["rolled-oats", isEgg || isNonVeg ? "whole-eggs" : "poha-flattened-rice", "banana"] },
        { slot: "morning_snack", picks: ["almonds", "imported-berries"] },
        {
          slot: "lunch",
          picks: [
            "quinoa",
            isNonVeg ? "chicken-breast" : dietType === "vegan" ? "soya-chunks" : "moong-dal",
            "mixed-sabzi",
          ],
        },
        { slot: "evening_snack", picks: ["whey-protein", "sprouted-green-moong"] },
        {
          slot: "dinner",
          picks: [
            "whole-wheat-roti",
            isNonVeg ? "chicken-breast" : isVeg ? "paneer-low-fat" : "soya-chunks",
            "mixed-sabzi",
          ],
        },
      ];
  }
}

export function getRegionalMealGuidance(
  cuisineStyle: CuisineStyle,
  country?: string | null,
  stateRegion?: string | null,
): { title: string; localSwaps: string } {
  const c = (country ?? "").trim().toLowerCase();
  const s = (stateRegion ?? "").trim().toLowerCase();
  const locLabel = [stateRegion, country].filter(Boolean).join(", ");

  if (cuisineStyle === "indian" || c.includes("india")) {
    if (
      s.includes("telangana") ||
      s.includes("andhra") ||
      s.includes("tamil") ||
      s.includes("karnataka") ||
      s.includes("kerala") ||
      s.includes("hyderabad") ||
      s.includes("chennai") ||
      s.includes("bengaluru") ||
      s.includes("bangalore")
    ) {
      return {
        title: locLabel ? `South Indian Regional Focus (${locLabel})` : "South Indian Regional Focus",
        localSwaps:
          "Easy local swaps: Idli/pesarattu/dosa (light oil) + sambar for breakfast; parboiled/steamed rice + dal/rasam + curd + eggs, fish, or grilled chicken for lunch & dinner.",
      };
    }
    if (
      s.includes("punjab") ||
      s.includes("delhi") ||
      s.includes("haryana") ||
      s.includes("uttar") ||
      s.includes("rajasthan") ||
      s.includes("himachal") ||
      s.includes("chandigarh")
    ) {
      return {
        title: locLabel ? `North Indian Regional Focus (${locLabel})` : "North Indian Regional Focus",
        localSwaps:
          "Easy local swaps: Besan chilla or oats/daliya for breakfast; whole-wheat roti + rajma, chole, dal, low-fat paneer, or grilled chicken + plain curd/buttermilk.",
      };
    }
    if (
      s.includes("maharashtra") ||
      s.includes("gujarat") ||
      s.includes("goa") ||
      s.includes("mumbai") ||
      s.includes("pune")
    ) {
      return {
        title: locLabel ? `West Indian Regional Focus (${locLabel})` : "West Indian Regional Focus",
        localSwaps:
          "Easy local swaps: Poha/upma/moong chilla for breakfast; jowar/bajra bhakri or chapati + usal/sprouts, dal, paneer, or coastal fish curry.",
      };
    }
    if (
      s.includes("bengal") ||
      s.includes("odisha") ||
      s.includes("assam") ||
      s.includes("bihar") ||
      s.includes("kolkata")
    ) {
      return {
        title: locLabel ? `East Indian Regional Focus (${locLabel})` : "East Indian Regional Focus",
        localSwaps:
          "Easy local swaps: Chira/oats + eggs or sprouts for breakfast; steamed rice + dal + light fish/chicken curry or soya + seasonal greens.",
      };
    }
    return {
      title: locLabel ? `Indian Regional Plan (${locLabel})` : "Indian Cuisine Plan",
      localSwaps:
        "Match macros with your everyday state staples (idli/poha/roti/bhakri, dal/rajma/chana, curd, eggs, paneer, soya, fish, or chicken) keeping oil measured.",
    };
  }

  return {
    title: locLabel
      ? `${CUISINE_LABELS[cuisineStyle]} Plan (${locLabel})`
      : `${CUISINE_LABELS[cuisineStyle]} Cuisine Plan`,
    localSwaps:
      cuisineStyle === "american"
        ? "Easy local swaps: Oatmeal/eggs/Greek yogurt bowls, whole-wheat wraps, sweet potato, turkey/chicken/tofu, broccoli, and natural peanut butter."
        : cuisineStyle === "mediterranean"
          ? "Easy local swaps: Chickpeas/hummus, Greek yogurt, whole-grain pita, olive oil (measured), fresh cucumber-tomato salads, fish, or chicken."
          : cuisineStyle === "east_asian"
            ? "Easy local swaps: Steamed rice, edamame/tofu, eggs, lean fish/chicken, stir-fried greens (measured oil), and sweet potato."
            : cuisineStyle === "middle_eastern"
              ? "Easy local swaps: Whole-wheat pita, hummus/chickpeas, grilled chicken/lean meat, yogurt/labneh, rice, and crisp herb salads."
              : cuisineStyle === "latin_american"
                ? "Easy local swaps: Black beans & rice, whole-wheat tortillas, eggs, grilled chicken/tofu, sweet potato, and fresh lime/salsa greens."
                : "Easy local swaps: Use accessible local whole grains, lean proteins, beans/lentils, dairy or soy, and seasonal vegetables from nearby markets.",
  };
}
