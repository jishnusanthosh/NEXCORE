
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
  "Streaming Gear": ["streaming gear", "webcam", "microphone", "mic"],
  "Gaming Laptop": ["gaming laptop", "laptop", "notebook"],
};

const getBudget = (message) => {
  const text = message.toLowerCase().replace(/,/g, "");

  const amountPattern = "(\\d+(?:\\.\\d+)?)\\s*(k|thousand|l|lakh)?";

  const patterns = [
    new RegExp(`(?:₹|rs\\.?|inr)\\s*${amountPattern}`, "i"),
    new RegExp(
      `(?:budget|under|below|within|around|maximum|max)\\s*(?:of|is|around)?\\s*(?:₹|rs\\.?|inr)?\\s*${amountPattern}`,
      "i"
    ),
    new RegExp(`${amountPattern}\\s*(?:budget|maximum|max)`, "i"),
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (!match) continue;

    const amount = Number(match[1]);
    const unit = match[2]?.toLowerCase();

    let budget = amount;

    if (unit === "k" || unit === "thousand") {
      budget *= 1000;
    }

    if (unit === "l" || unit === "lakh") {
      budget *= 100000;
    }

    if (Number.isFinite(budget) && budget >= 1000) {
      return budget;
    }
  }

  return null;
};

const getCategories = (message) => {
  const text = message.toLowerCase();

  const laptopIntent =
    /\b(autocad|auto cad|cad|drafting|draftsman|draftsmen|draftman|draughtsman)\b/i.test(
      text
    );

  if (laptopIntent) {
    return ["Gaming Laptop"];
  }

  const desktopBuildIntent =
    /\b(pc|desktop|computer)\b/i.test(text) &&
    /\b(build|assemble|assembling|editing|video editing|gaming|workstation|rendering|design|suggest|recommend)\b/i.test(
      text
    );

  if (desktopBuildIntent) {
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

// Find products using their actual names
const getExactProduct = async (message) => {
  const searchText = message
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!searchText) return [];

  // First check exact product name
  const exactProduct = await Product.findOne({
    isActive: true,
    stock: { $gt: 0 },
    name: { $regex: `^${searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
  })
    .select(
      "name brand category description price stock specifications images"
    )
    .lean();

  if (exactProduct) {
    return [exactProduct];
  }

  // Check partial product name
  const searchWords = searchText.split(" ").filter((word) => word.length > 2);

  if (searchWords.length === 0) return [];

  const productConditions = searchWords.map((word) => ({
    name: {
      $regex: word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    },
  }));

  return Product.find({
    isActive: true,
    stock: { $gt: 0 },
    $and: productConditions,
  })
    .select(
      "name brand category description price stock specifications images"
    )
    .sort({ isFeatured: -1, price: 1 })
    .limit(10)
    .lean();
};

// Format product data for AI and frontend
const formatProducts = (products) => {
  return products.map((product) => ({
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
  }));
};

export const getRelevantProducts = async (message) => {
  const budget = getBudget(message);
  const categories = getCategories(message);

  console.log("PRODUCT SEARCH:", {
    message,
    budget,
    categories,
  });

  // First search for a specific product name
  const specificProducts = await getExactProduct(message);

  if (specificProducts.length > 0) {
    console.log("SPECIFIC PRODUCTS FOUND:", specificProducts.length);

    return {
      budget,
      categories: specificProducts.map((product) => product.category),
      products: formatProducts(specificProducts),
    };
  }

  // If no specific product was found, search by category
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

  if (budget !== null) {
    filter.price = { $lte: budget };
  }

  const products = await Product.find(filter)
    .select(
      "name brand category description price stock specifications images"
    )
    .sort({ isFeatured: -1, price: 1 })
    .limit(20)
    .lean();

  console.log("MATCHED PRODUCTS:", products.length);

  return {
    budget,
    categories,
    products: formatProducts(products),
  };
};
