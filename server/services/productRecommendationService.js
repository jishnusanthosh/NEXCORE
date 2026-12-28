
import Product from "../models/Products.js";

// Product category keywords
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

const pcCategories = [
  "CPU",
  "Motherboard",
  "GPU",
  "RAM",
  "Storage",
  "Power Supply",
  "Cabinet",
  "Cooler",
];

// Extract budget from user message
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

    new RegExp(`${amountPattern}\\s*(?:inr|rs\\.?|rupees)`, "i"),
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

// Identify PC build requests
const isPCBuildRequest = (message) => {
  const text = message.toLowerCase();

  const hasPCKeyword =
    /\b(pc|desktop|computer|gaming rig|custom rig)\b/i.test(text);

  const hasBuildIntent =
    /\b(build|builds|assemble|assembling|configuration|configure|suggest|recommend|specs|specification|available|budget|gaming|workstation|rendering|editing)\b/i.test(
      text
    );

  const followUpIntent =
    /\b(available specs|available products|available components|suggest with|recommend with|budget pc|available pc|build a pc|building a pc)\b/i.test(
      text
    );

  return (hasPCKeyword && hasBuildIntent) || followUpIntent;
};

// Identify laptop requests
const isLaptopRequest = (message) => {
  return /\b(laptop|notebook|autocad|auto cad|cad|drafting|draftsman|draftsmen|draftman|draughtsman)\b/i.test(
    message
  );
};

// Find requested categories
const getCategories = (message) => {
  const text = message.toLowerCase();

  if (isLaptopRequest(text)) {
    return ["Gaming Laptop"];
  }

  if (isPCBuildRequest(text)) {
    return pcCategories;
  }

  return Object.entries(categoryKeywords)
    .filter(([, keywords]) =>
      keywords.some((keyword) => text.includes(keyword))
    )
    .map(([category]) => category);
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
    compatibility: product.compatibility || {},
    images: product.images || [],
    discountPercentage: product.discountPercentage || 0,
    discountStartDate: product.discountStartDate || null,
    discountEndDate: product.discountEndDate || null,
  }));
};

// Find a specifically mentioned product
const getExactProduct = async (message) => {
  const searchText = message
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!searchText) return [];

  const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Exact product name
  const exactProduct = await Product.findOne({
    isActive: true,
    stock: { $gt: 0 },
    name: {
      $regex: `^${escapeRegex(searchText)}$`,
      $options: "i",
    },
  })
    .select(
      "name brand category description price stock specifications images compatibility discountPercentage discountStartDate discountEndDate"
    )
    .lean();

  if (exactProduct) {
    return [exactProduct];
  }

  return [];
};

// Fetch available products category by category
const getProductsByCategories = async (categories) => {
  const allProducts = [];

  for (const category of categories) {
    const products = await Product.find({
      isActive: true,
      stock: { $gt: 0 },
      category,
    })
      .select(
        "name brand category description price stock specifications images compatibility discountPercentage discountStartDate discountEndDate isFeatured"
      )
      .sort({ price: 1, isFeatured: -1 })
      .limit(8)
      .lean();

    allProducts.push(...products);
  }

  return allProducts;
};

// Main product recommendation function
export const getRelevantProducts = async (message) => {
  const budget = getBudget(message);
  const categories = getCategories(message);
  const pcBuildRequest = isPCBuildRequest(message);

  console.log("PRODUCT SEARCH:", {
    message,
    budget,
    categories,
    pcBuildRequest,
  });

  // Search exact product only for non-PC-build requests
  if (!pcBuildRequest) {
    const specificProducts = await getExactProduct(message);

    if (specificProducts.length > 0) {
      console.log("SPECIFIC PRODUCTS FOUND:", specificProducts.length);

      return {
        budget,
        categories: specificProducts.map((product) => product.category),
        isPCBuildRequest: false,
        products: formatProducts(specificProducts),
      };
    }
  }

  // No matching category
  if (categories.length === 0) {
    return {
      budget,
      categories: [],
      isPCBuildRequest: false,
      products: [],
    };
  }

  // IMPORTANT:
  // Do not apply the complete PC budget to individual products.
  // Fetch affordable candidates from every requested category.
  const products = await getProductsByCategories(categories);

  console.log("MATCHED PRODUCTS:", products.length);

  const formattedProducts = formatProducts(products);

  // Return all available products and budget to the AI.
  return {
    budget,
    categories,
    isPCBuildRequest: pcBuildRequest,
    products: formattedProducts,
  };
};
