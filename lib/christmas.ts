/* The Island Christmas set menu, from the 2025 sheet on the old site
   ("GUANA xmas menu-2"). Subject to change; confirm the 2026 version. */

export const CHRISTMAS = {
  title: "Island Christmas set menu",
  price: "£49.95",
  perPerson: true,
  included: "Welcome drink included",
  /** The banner shows from this day through `last` (inclusive), London time. */
  first: { month: 11, day: 1 },
  last: { month: 12, day: 26 },
  courses: [
    {
      title: "Starters",
      dishes: [
        { name: "Empanadas", description: "Jalapeño and cheese." },
        { name: "Pumpkin soup", description: "Oak-smoked, spiced, with coconut cream and pandesal bread.", diet: "Vegan" },
        { name: "Fish chowder", description: "Creamy sea bass and potato soup with bread." },
        { name: "Loaded nachos", description: "Tortilla chips, minced beef, melted cheese, jalapeños, salsa, guacamole and sour cream." },
        { name: "Cranberry BBQ jerk wings", description: "Tossed in cranberry BBQ jerk sauce." },
        { name: "Crispy calamari", description: "With aioli." },
      ],
    },
    {
      title: "Roasts",
      intro:
        "A jerk-seasoned main with roast potatoes, carrots, cabbage, sprouts, stuffing, plantain and Yorkshire pudding, covered in jerk gravy.",
      dishes: [
        { name: "Half chicken on the bone" },
        { name: "Boneless chicken", description: "Chicken thigh." },
        { name: "Roast beef", description: "Pink or well done." },
        { name: "Sea bass", description: "Fillets." },
        { name: "Portobello mushroom", diet: "Vegan" },
        { name: "Big Daddy Roast", description: "Half chicken and beef with all the trimmings. £8 supplement." },
      ],
    },
    {
      title: "Mains",
      dishes: [
        { name: "Curry lamb shank", description: "With rice & peas, fried plantain and salad." },
        { name: "Oxtail butter bean stew", description: "With rice & peas, fried plantain and salad." },
        { name: "Vegetable trio", description: "Black bean, chickpea and spinach callaloo okra stew, with rice & peas, fried plantain and salad." },
      ],
    },
    {
      title: "Desserts",
      dishes: [
        { name: "Banana pudding", description: "Sponge, banana, vanilla custard and whipped cream, served cold." },
        { name: "Guyabano sorbet", description: "Tropical soursop sorbet.", diet: "Vegan" },
        { name: "Fruit cake", description: "Caribbean-spiced, rum-soaked fruit cake with custard or ice cream." },
        { name: "Biscoff cheesecake", description: "With whipped cream." },
      ],
    },
  ],
  notes: [
    "All food is halal.",
    "Pre-order only. Tell us your group size, date and dietary needs and we'll do the rest.",
    "We can't guarantee any dish is free from allergens. Please tell us about allergies.",
    "The menu may change at short notice.",
  ],
} as const;

/** Is the Christmas offer live on this date (London)? Pure, so it can be tested. */
export function isChristmasSeason(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", month: "numeric", day: "numeric" }).formatToParts(now);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  const key = month * 100 + day;
  const { first, last } = CHRISTMAS;
  return key >= first.month * 100 + first.day && key <= last.month * 100 + last.day;
}
