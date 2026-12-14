
import Product from "../models/Products.js";

const categoryKeywords = {
  CPU: ["cpu", "processor"],
  GPU: ["gpu", "graphics card", "graphic card"],
  Motherboard: ["motherboard", "mainboard"],
  RAM: ["ram", "memory"],
  Storage: ["storage", "ssd", "hdd", "hard drive"],
  "Power Supply": ["power supply", "psu"],
  Cabinet: ["cabinet", "pc case", "computer case"],
  Cooler: ["cooler", "cpu cooler", "liquid cooler"],
  Monitor: ["monitor", "display", "screen"],
  Keyboard: ["keyboard"],
  Mouse: ["mouse", "gaming mouse"],
  Headset: ["headset", "headphone", "headphones"],
  Console: ["console", "playstation", "xbox"],
  Controller: ["controller", "gamepad"],
  Speaker: ["speaker", "speakers"],
  "Streaming Gear": [
    "streaming gear",
    "webcam",
    "microphone",
    "mic",
  ],
  "Gaming Laptop": [
    "gaming laptop",
    "laptop",
    "notebook",
    "notebook computer",
  ],
};

const getBudget = (message) => {
  const text = message.toLowerCase().replace(/,/g, "");

  const amountPattern = "(\\d+(?:\\.\\d+)?)\\s*(k|thousand|l|lakh)?";

  const currencyRegex = new RegExp(
    `(?:₹|rs\\.?|inr)\\s*${amountPattern}`,
    "i"
  );

  const budgetRegex = new RegExp(
    `(?:budget|under|below|within|around|range of|maximum|max)\\s*(?:of|is|around)?\\s*(?:₹|rs\\.?|inr)?\\s*${amountPattern}`,
    "i"
  );

  const match =
    text.match(currencyRegex) ||
    text.match(budgetRegex);

  if (!match) return null;

  const amount = Number(match[1]);
  const unit = match[2]?.toLowerCase();

  let budget = amount;

  if (unit === "k" || unit === "thousand") {
    budget *= 1000;
  }

  if (unit === "l" || unit === "lakh") {
    budget *= 100000;
  }

  return Number.isFinite(budget) && budget >= 1000
    ? budget
    : null;
};

const getCategories = (message) => {
  const text = message.toLowerCase();

  // CAD and drafting-related requests usually require a laptop.
  const laptopIntent =
    /\b(autocad|auto cad|cad|drafting|draftsman|draftsmen|draftman|draughtsman)\b/i.test(
      text
    );

  if (laptopIntent) {
    return ["Gaming Laptop"];
  }

  // Custom desktop PC build.
  if (
    /gaming pc|custom pc|desktop pc|build a pc|pc build|computer build/i.test(
      text
    )
  ) {
    return [
      "CPU",
      "GPU",
      "Motherboard",
      "RAM",
      "Storage",
      "Power Supply",
      "Cabinet",
      "Cooler",
    ];
  }

  return Object.entries(categoryKeywords)
    .filter(([, keywords]) =>
      keywords.some((keyword) => text.includes(keyword))
    )
    .map(([category]) => category);
};

export const getRelevantProducts = async (message) => {
  const budget = getBudget(message);
  const categories = getCategories(message);

  // Never search the entire catalogue without a detected category.
  if (categories.length === 0) {
    return {
      budget,
      categories: [],
      products: [],
    };
  }

  const filter = {
    isActive: true,
    stock: { $gt: 0 },
    category: { $in: categories },
  };

  // Apply the customer's maximum budget.
  if (budget !== null) {
    filter.price = { $lte: budget };
  }

  const products = await Product.find(filter)
    .select(
      "name brand category description price stock specifications images"
    )
    .sort({ isFeatured: -1, price: 1 })
    .limit(10)
    .lean();

  return {
    budget,
    categories,
    products: products.map((product) => ({
      id: product._id.toString(),
      name: product.name,
      brand: product.brand,
      category: product.category,
      description: product.description,
      price: product.price,
      stock: product.stock,
      specifications:
        product.specifications instanceof Map
          ? Object.fromEntries(product.specifications)
          : product.specifications || {},
      images: product.images || [],
    })),
  };
};
