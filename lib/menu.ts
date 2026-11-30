/* The menus, as published on guanabanarestaurant.com/main-menu in November 2026:
   the food sheet, the drinks sheet and the party set menu. Prices in pounds.
   The food sheet replaces the August 2026 printed menu (Island Roast boneless is
   now £29; mocktails and Supermalt are new). The restaurant serves its own drinks
   from 19 November 2026; BYOB is not mentioned. Confirm before launch. */

export type Diet = "v" | "ve";
export type Dish = {
  name: string;
  /** A number of pounds, or text for split prices such as "15.0 / 7.0". */
  price: number | string;
  description?: string;
  diet?: Diet[];
};
export type MenuSection = {
  id: string;
  title: string;
  /** One line under the heading: when it's served, or how it's priced. */
  kicker?: string;
  intro?: string;
  dishes: Dish[];
};

export const DIET_LABEL: Record<Diet, string> = { v: "Vegetarian", ve: "Vegan" };

export const FOOD: MenuSection[] = [
  {
    id: "starters",
    title: "Starters",
    dishes: [
      { name: "Cheese empanada", price: 4, description: "With aji sauce. One portion.", diet: ["v"] },
      { name: "Oak smoked wings", price: 16, description: "Honey BBQ, spicy jerk or mixed." },
      { name: "Corn ribs", price: 7, description: "With jerk butter.", diet: ["v"] },
      { name: "Cactus fries", price: 9, description: "With sour cream and chives.", diet: ["v", "ve"] },
      { name: "Crispy calamari", price: 13, description: "With aioli." },
      { name: "Garlic jerk prawns", price: 14, description: "With toasted pandesal bread." },
    ],
  },
  {
    id: "mains",
    title: "Mains",
    dishes: [
      {
        name: "Jerk chicken",
        price: 25,
        description:
          "Boneless or half baby chicken, oak smoked and grilled, with plantain and rice & peas. Honey BBQ, spicy jerk or mixed.",
      },
      { name: "Lamb shank curry", price: 30, description: "Plantain, rice & peas, salad." },
      { name: "Wagyu beef rib", price: 36, description: "With homeslaw and salad." },
      { name: "Oxtail butter bean stew", price: 29.5, description: "Plantain, rice & peas, salad." },
      { name: "Pan-fried sea bass", price: 23, description: "With feta mash and coconut herb sauce." },
      {
        name: "Carlita's vegetable trio",
        price: 22,
        description: "Black bean, chickpea, spinach callaloo & okra, plantain, rice & peas, salad.",
        diet: ["ve"],
      },
      {
        name: "Mandem chicken burger",
        price: 24,
        description:
          "Weekdays only. Oak smoked jerk chicken thigh in a homemade bun with cheese and burger sauce, with fries and jerk gravy.",
      },
      { name: "Jerk chicken alfredo", price: 22, description: "Penne, jerk chicken thigh, creamy jerk mushroom sauce." },
      {
        name: "Jerk caesar salad",
        price: 20,
        description: "Oak smoked jerk chicken, parmesan, tortilla croutons, cos lettuce, caesar dressing.",
      },
    ],
  },
  {
    id: "island-roast",
    title: "Island Roast",
    kicker: "Saturday & Sunday",
    intro:
      "Oak smoked in our signature jerk marinade, with plantain, baby carrots, roast potatoes, Yorkshire pudding and grilled cabbage, topped with jerk gravy.",
    dishes: [
      { name: "Half jerk chicken", price: 28 },
      { name: "Jerk boneless roast", price: 29 },
      { name: "Beef roast", price: 27, description: "Pink or well done." },
      { name: "Sea bass roast", price: 26 },
      { name: "Portobello mushroom", price: 25, diet: ["v"] },
    ],
  },
  {
    id: "platters",
    title: "Platters",
    kicker: "Weekdays only",
    dishes: [
      {
        name: "Big Ting platter",
        price: 90,
        description:
          "For 4. Oak smoked jerk baby chicken, jerk wings (spicy or BBQ), BBQ beef rib, jerk corn ribs, plantain, homeslaw, rice & peas, chips, tortillas, mixed salad, jerk gravy, honey BBQ sauce.",
      },
      {
        name: "Jerk chicken platter",
        price: 56,
        description:
          "For 2. Two oak smoked half baby jerk chickens, pulled beef, tortillas, plantain, rice & peas, homeslaw, fries.",
      },
    ],
  },
  {
    id: "sides",
    title: "Sides",
    dishes: [
      { name: "Plantain", price: 7 },
      { name: "Homeslaw", price: 6 },
      { name: "Fries", price: 6 },
      { name: "Parmesan & garlic fries", price: 7.5 },
      { name: "Mac & cheese", price: 14 },
      { name: "Spinach, callaloo & okra", price: 7, diet: ["ve"] },
      { name: "Creamy mash", price: 6 },
      { name: "Jollof rice", price: 7 },
      { name: "Rice & peas", price: 6 },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    dishes: [
      { name: "Biscoff cheesecake", price: 8, description: "With whipped cream." },
      { name: "Mango crumble", price: 8.5, description: "With ice cream or custard.", diet: ["v"] },
      { name: "Banana pudding", price: 8, description: "Topped with whipped cream." },
      { name: "Lychee sorbet", price: 7, description: "Three scoops.", diet: ["ve"] },
    ],
  },
];

export const DRINKS: MenuSection[] = [
  {
    id: "cocktails",
    title: "Cocktails",
    dishes: [
      { name: "Hennessy sour", price: 12, description: "Cognac, almond liqueur, lemon, vegan foam." },
      { name: "Sorrel & ginger highball", price: 10.5, description: "Vodka, Caribbean sorrel, lime, fresh ginger and ginger beer." },
      { name: "Piña colada", price: 12, description: "Coconut rum, dark rum, pineapple, lime." },
      { name: "Caribbean rum punch", price: 13.5, description: "Dark rum, white rum, passion fruit, pineapple, mango, orange, grenadine." },
      { name: "Spicy mango & coconut marg", price: 12, description: "Tequila blanco, Cointreau, mango, coconut syrup, lime, chilli bitters." },
      { name: "Cucumber & tequila smash", price: 11, description: "Tequila blanco, cucumber, mint, lime." },
      { name: "Coconut & caramel espresso martini", price: 13, description: "Vodka, espresso, Kahlúa, desiccated coconut." },
    ],
  },
  {
    id: "mocktails",
    title: "Mocktails",
    kicker: "Jug / glass",
    dishes: [
      { name: "Lychee mojito", price: "15.0 / 7.0", description: "Lychee juice, lime, mint." },
      { name: "Tropical sunset", price: "16.0 / 8.0", description: "Mango, passion fruit, pineapple, orange, lime, grenadine." },
      { name: "Sorrel & ginger iced tea", price: 8, description: "Caribbean sorrel, cinnamon, fresh ginger, lime." },
    ],
  },
  {
    id: "juices",
    title: "Fresh juices",
    dishes: [
      { name: "Orange juice", price: 6 },
      { name: "Kingston Kick", price: 7.5, description: "Carrot and ginger." },
      { name: "Fresh apple juice", price: 7.5, description: "Fresh green apples." },
      { name: "Green Zinger", price: 7.5, description: "Green apple, ginger, lemon." },
      { name: "Carrot juice", price: 7.5 },
    ],
  },
  {
    id: "soft-drinks",
    title: "Soft drinks",
    dishes: [
      { name: "Nigerian Coke or Fanta", price: 7 },
      { name: "Coke, Coke Zero or lemonade", price: 4 },
      { name: "Ginger beer or Fanta Orange", price: 4 },
      { name: "Supermalt original 330ml", price: 4.5 },
      { name: "Still or sparkling water 750ml", price: 5 },
    ],
  },
  {
    id: "rum",
    title: "Rum",
    kicker: "25ml / 50ml",
    dishes: [
      { name: "Malibu", price: "4.0 / 6.0" },
      { name: "Wray & Nephew", price: "6.0 / 10.0" },
      { name: "Koko Kanu", price: "5.0 / 8.0" },
      { name: "Sailor Jerry spiced", price: "5.0 / 9.0" },
      { name: "Myers's dark", price: "6.0 / 10.0" },
      { name: "Appleton", price: "6.0 / 11.0" },
    ],
  },
  {
    id: "spirits",
    title: "Spirits",
    kicker: "25ml / 50ml",
    dishes: [
      { name: "Absolut vodka", price: "4.0 / 6.0" },
      { name: "Beefeater gin", price: "4.0 / 6.0" },
      { name: "Olmeca tequila", price: "5.0 / 8.0" },
      { name: "Johnnie Walker", price: "5.0 / 8.0" },
      { name: "Buffalo Trace", price: "5.0 / 8.0" },
      { name: "Hennessy", price: "6.0 / 10.0" },
    ],
  },
  {
    id: "beer",
    title: "Beer",
    dishes: [
      { name: "Red Stripe 440ml", price: 6, description: "4.7% ABV, Jamaican-style lager." },
      { name: "Lucky Saint 330ml", price: 4.5, description: "0.5% ABV, low-alcohol lager." },
    ],
  },
  {
    id: "wine",
    title: "Wine",
    kicker: "Glass / carafe / bottle",
    dishes: [
      { name: "Prosecco, Vincenzo Toffoli", price: "8.0 / 36.0", description: "Sparkling. Italy. Glass / bottle." },
      { name: "Rosé, Henri Nordoc", price: "7.0 / 20.0 / 32.0", description: "France." },
      { name: "Orange, Val de Resa", price: "7.0 / 20.0 / 34.0", description: "Spain." },
      { name: "Sweet, Paolo Saracco", price: "6.5 / 50.0", description: "Italy. Glass / bottle." },
      { name: "Pinot Grigio, Vinvita", price: "7.0 / 20.0 / 35.0", description: "White. Italy." },
      { name: "Sauvignon Blanc, Benoit Daridan", price: "8.0 / 23.0 / 40.0", description: "White. France." },
      { name: "Pecorino, Jasci & Marchesani", price: 45, description: "White. Italy. Bottle." },
      { name: "Pays d'Oc Rouge, Villa St Jean", price: "7.0 / 20.0 / 35.0", description: "Red. Grenache blend." },
      { name: "Teil de Lucbert, Côtes du Marmandais", price: "8.0 / 23.0 / 40.0", description: "Red. Merlot, Cabernet." },
      { name: "Barbera d'Asti, Folli e Benato", price: 45, description: "Red. Barbera. Bottle." },
    ],
  },
];

/** The party set menu: three courses, a choice of one at each. Prices are supplements. */
export const PARTY = {
  price: 52,
  terms: [
    "For 10 guests and over.",
    "£30 deposit per person to book.",
    "Cake charge £20.",
    "Unlimited soft drinks: one jug of Coke, Zero, Sprite or Fanta between four.",
  ],
  courses: [
    {
      id: "party-starter",
      title: "Starter",
      dishes: [
        { name: "Corn ribs", price: "", description: "With jerk butter.", diet: ["v"] },
        { name: "Cheese empanadas x 2", price: "", description: "With aji sauce.", diet: ["v"] },
        { name: "Oak smoked jerk wings", price: "", description: "Honey BBQ, spicy jerk or mixed." },
        { name: "Cactus fries", price: "", description: "With sour cream and chives.", diet: ["v"] },
        { name: "Crispy calamari", price: "", description: "With Scotch bonnet and lime aioli." },
      ],
    },
    {
      id: "party-main",
      title: "Main",
      dishes: [
        { name: "Lamb shank curry", price: "+£5", description: "Plantain, rice & peas, salad." },
        { name: "Half jerk chicken on the bone", price: "", description: "Fried plantain, rice & peas, salad." },
        { name: "Boneless jerk chicken", price: "", description: "Fried plantain, rice & peas, salad." },
        { name: "Pan-fried sea bass", price: "", description: "Feta mash, coconut herb sauce." },
        { name: "Oxtail butter bean stew", price: "", description: "Plantain, rice & peas, salad." },
        { name: "Carlita's vegetable trio", price: "", description: "Black bean stew, chickpea stew, callaloo & okra, plantain, rice & peas.", diet: ["ve"] },
      ],
    },
    {
      id: "party-roast",
      title: "Or the Island Roast",
      kicker: "Saturday & Sunday only",
      dishes: [
        { name: "Half jerk chicken", price: "+£2" },
        { name: "Roast beef", price: "+£1" },
        { name: "Sea bass roast", price: "" },
        { name: "Portobello mushroom", price: "", diet: ["v"] },
      ],
    },
    {
      id: "party-dessert",
      title: "Dessert",
      dishes: [
        { name: "Banana pudding", price: "" },
        { name: "Biscoff cheesecake", price: "", diet: ["v"] },
        { name: "Mango crumble", price: "", diet: ["v"] },
        { name: "Lychee sorbet", price: "", diet: ["ve"] },
      ],
    },
  ] satisfies MenuSection[],
};

export const MENU_NOTES = [
  "All our meat is halal.",
  "Our oak smoked jerk chicken can look pink from the natural smoking process. It's cooked through to a safe temperature.",
  "Our food may contain or come into contact with allergens. Please tell us about any allergies or dietary needs.",
  "A discretionary 12.5% service charge is added to your bill.",
] as const;

/** Menu prices are printed the way the restaurant prints them: 25.0, 29.5, "15.0 / 7.0". */
export function menuPrice(price: number | string): string {
  return typeof price === "number" ? price.toFixed(1) : price;
}

export function findDish(sectionId: string, name: string): Dish | undefined {
  return [...FOOD, ...DRINKS].find((s) => s.id === sectionId)?.dishes.find((d) => d.name === name);
}

/** The house favourites at the top of the food menu: a dish (or the cheapest in a section) and its photo. */
export const FAVOURITES: { section: string; name?: string; title: string; note: string; image: string; width: number; height: number; alt: string }[] = [
  { section: "mains", name: "Jerk chicken", title: "Jerk chicken", note: "Oak smoked, honey BBQ or spicy jerk", image: "/gallery/jerk-chicken.webp", width: 1500, height: 1500, alt: "Two plates of oak smoked jerk chicken with rice & peas and salad" },
  { section: "island-roast", title: "Island Roast", note: "Saturday & Sunday", image: "/gallery/island-roast.webp", width: 1500, height: 1500, alt: "Island Roast with sliced beef, roast potatoes and carrots" },
  { section: "starters", name: "Cactus fries", title: "Cactus fries", note: "With sour cream and chives", image: "/gallery/cactus-fries.webp", width: 1500, height: 2250, alt: "Cactus fries on a long plate with a pot of sour cream" },
  { section: "mains", name: "Pan-fried sea bass", title: "Pan-fried sea bass", note: "Feta mash, coconut herb sauce", image: "/gallery/sea-bass.webp", width: 1500, height: 1000, alt: "Pan-fried sea bass on feta mash with coconut herb sauce" },
  { section: "platters", name: "Big Ting platter", title: "Big Ting platter", note: "For four, weekdays", image: "/gallery/jerk-platter.webp", width: 1024, height: 1280, alt: "A sharing platter of jerk chicken, rice, salad and sides" },
];

/** The price shown on a favourite card: the dish's price, or "from" the cheapest dish in its section. */
export function favouritePrice(f: (typeof FAVOURITES)[number]): string {
  if (f.name) {
    const d = findDish(f.section, f.name);
    return d ? menuPrice(d.price) : "";
  }
  const nums = (FOOD.find((s) => s.id === f.section)?.dishes ?? []).map((d) => d.price).filter((p): p is number => typeof p === "number");
  return nums.length ? `from ${menuPrice(Math.min(...nums))}` : "";
}
