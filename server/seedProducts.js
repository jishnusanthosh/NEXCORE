
import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/Products.js";

dotenv.config();

const categories = [
  {
    category: "CPU",
    products: [
      ["Ryzen 5 7600", "AMD", 18999],
      ["Ryzen 7 7800X3D", "AMD", 35999],
      ["Ryzen 9 7950X", "AMD", 52999],
      ["Core i5 14600K", "Intel", 24999],
      ["Core i7 14700K", "Intel", 38999],
    ],
    specifications: { Socket: "AM5 / LGA1700", Type: "Desktop Processor" },
  },
  {
    category: "GPU",
    products: [
      ["GeForce RTX 4060", "NVIDIA", 28999],
      ["GeForce RTX 4070 Super", "NVIDIA", 58999],
      ["GeForce RTX 4080 Super", "NVIDIA", 109999],
      ["Radeon RX 7600", "AMD", 25999],
      ["Radeon RX 7800 XT", "AMD", 49999],
    ],
    specifications: { Type: "Graphics Card", Interface: "PCI Express" },
  },
  {
    category: "Motherboard",
    products: [
      ["B650 Gaming Plus WiFi", "MSI", 16999],
      ["ROG Strix B650E-F", "ASUS", 28999],
      ["B760M DS3H DDR5", "Gigabyte", 11999],
      ["Z790 Aorus Elite AX", "Gigabyte", 29999],
      ["TUF Gaming B550-Plus", "ASUS", 13999],
    ],
    specifications: { FormFactor: "ATX / Micro ATX", Type: "Desktop Motherboard" },
  },
  {
    category: "RAM",
    products: [
      ["Vengeance LPX 16GB DDR4", "Corsair", 3499],
      ["Vengeance RGB 32GB DDR5", "Corsair", 8999],
      ["Fury Beast 16GB DDR5", "Kingston", 4299],
      ["Trident Z5 RGB 32GB", "G.Skill", 9999],
      ["Ripjaws V 32GB DDR4", "G.Skill", 6499],
    ],
    specifications: { Type: "Desktop Memory", Capacity: "16GB / 32GB" },
  },
  {
    category: "Storage",
    products: [
      ["990 EVO 1TB NVMe SSD", "Samsung", 7999],
      ["SN770 1TB NVMe SSD", "Western Digital", 6999],
      ["P3 Plus 2TB NVMe SSD", "Crucial", 10999],
      ["870 EVO 1TB SATA SSD", "Samsung", 8999],
      ["BarraCuda 2TB HDD", "Seagate", 5499],
    ],
    specifications: { Type: "SSD / HDD", Interface: "NVMe / SATA" },
  },
  {
    category: "Power Supply",
    products: [
      ["RM750e 750W Gold", "Corsair", 9999],
      ["MWE 650 Bronze V2", "Cooler Master", 5999],
      ["Focus GX-850 850W", "Seasonic", 12999],
      ["Toughpower GF1 750W", "Thermaltake", 10999],
      ["A750GL 750W Gold", "MSI", 8499],
    ],
    specifications: { Type: "ATX Power Supply", Efficiency: "80 Plus Certified" },
  },
  {
    category: "Cabinet",
    products: [
      ["H5 Flow Mid Tower", "NZXT", 8999],
      ["4000D Airflow", "Corsair", 7499],
      ["Lancool 216 RGB", "Lian Li", 9999],
      ["TD500 Mesh V2", "Cooler Master", 8999],
      ["O11 Dynamic EVO", "Lian Li", 14999],
    ],
    specifications: { Type: "Mid Tower", SidePanel: "Tempered Glass" },
  },
  {
    category: "Cooler",
    products: [
      ["Hyper 212 Halo", "Cooler Master", 3499],
      ["AK620 Air Cooler", "DeepCool", 5499],
      ["LS720 Liquid Cooler", "DeepCool", 10999],
      ["Kraken 240 RGB", "NZXT", 13999],
      ["Liquid Freezer III 360", "Arctic", 11999],
    ],
    specifications: { Type: "CPU Cooling", Compatibility: "AM4 / AM5 / Intel" },
  },
  {
    category: "Monitor",
    products: [
      ["Odyssey G5 27 Inch", "Samsung", 21999],
      ["UltraGear 24GN60R", "LG", 12999],
      ["VG27AQ 27 Inch", "ASUS", 24999],
      ["G24F 2 Gaming Monitor", "Gigabyte", 14999],
      ["Nitro XV272U", "Acer", 19999],
    ],
    specifications: { Type: "Gaming Monitor", Resolution: "Full HD / QHD" },
  },
  {
    category: "Keyboard",
    products: [
      ["K70 RGB Mechanical", "Corsair", 10999],
      ["BlackWidow V4", "Razer", 12999],
      ["G Pro X Mechanical", "Logitech", 9999],
      ["Apex 3 RGB", "SteelSeries", 4999],
      ["Alloy Origins Core", "HyperX", 7999],
    ],
    specifications: { Type: "Gaming Keyboard", Connection: "USB" },
  },
  {
    category: "Mouse",
    products: [
      ["G502 Hero", "Logitech", 3999],
      ["DeathAdder V3", "Razer", 6999],
      ["Basilisk V3", "Razer", 4999],
      ["Pulsefire Haste 2", "HyperX", 4999],
      ["Aerox 3 Wireless", "SteelSeries", 7999],
    ],
    specifications: { Type: "Gaming Mouse", Connection: "Wired / Wireless" },
  },
  {
    category: "Headset",
    products: [
      ["Cloud II Gaming Headset", "HyperX", 7999],
      ["BlackShark V2 X", "Razer", 3999],
      ["G733 Lightspeed", "Logitech", 11999],
      ["Arctis Nova 7", "SteelSeries", 15999],
      ["HS80 RGB Wireless", "Corsair", 12999],
    ],
    specifications: { Type: "Gaming Headset", Microphone: "Included" },
  },
  {
    category: "Console",
    products: [
      ["PlayStation 5 Slim", "Sony", 44999],
      ["Xbox Series X", "Microsoft", 49999],
      ["Xbox Series S", "Microsoft", 29999],
      ["Nintendo Switch OLED", "Nintendo", 31999],
      ["PlayStation 5 Digital", "Sony", 39999],
    ],
    specifications: { Type: "Gaming Console", Connectivity: "HDMI / WiFi" },
  },
  {
    category: "Controller",
    products: [
      ["DualSense Wireless Controller", "Sony", 5999],
      ["Xbox Wireless Controller", "Microsoft", 5499],
      ["Elite Series 2 Controller", "Microsoft", 15999],
      ["Pro Controller", "Nintendo", 5999],
      ["Wolverine V2 Chroma", "Razer", 11999],
    ],
    specifications: { Type: "Gaming Controller", Connection: "Wired / Wireless" },
  },
  {
    category: "Speaker",
    products: [
      ["Z407 Bluetooth Speakers", "Logitech", 7999],
      ["Pebble V3 Speakers", "Creative", 3499],
      ["Nommo Chroma", "Razer", 11999],
      ["SoundSticks 4", "Harman Kardon", 18999],
      ["Stage Air V2", "Creative", 4999],
    ],
    specifications: { Type: "Gaming Speakers", Connection: "USB / Bluetooth" },
  },
  {
    category: "Streaming Gear",
    products: [
      ["Wave 3 USB Microphone", "Elgato", 13999],
      ["Stream Deck MK.2", "Elgato", 14999],
      ["C922 Pro Webcam", "Logitech", 7999],
      ["QuadCast S Microphone", "HyperX", 15999],
      ["Yeti USB Microphone", "Blue", 11999],
    ],
    specifications: { Type: "Streaming Equipment", Connection: "USB" },
  },
  {
    category: "Gaming Laptop",
    products: [
      ["ROG Strix G16", "ASUS", 119999],
      ["Legion 5 Pro", "Lenovo", 129999],
      ["Predator Helios Neo 16", "Acer", 109999],
      ["Omen 16", "HP", 99999],
      ["Katana 15", "MSI", 89999],
    ],
    specifications: { Type: "Gaming Laptop", Display: "144Hz or Higher" },
  },
];

const seedProducts = categories.flatMap(({ category, products, specifications }) =>
  products.map(([name, brand, price], index) => ({
    name,
    brand,
    category,
    description: `${name} by ${brand}. Explore this ${category.toLowerCase()} product at NEXCORE and upgrade your gaming setup.`,
    price,
    images: [
      `https://placehold.co/600x600/111827/FFFFFF?text=${encodeURIComponent(category)}`,
    ],
    stock: 10 + index * 5,
    specifications,
    isFeatured: index === 0,
    isActive: true,
  }))
);

const seedDatabase = async () => {
  try {
    await connectDB();

    const existingProducts = await Product.find(
      {
        $or: seedProducts.map(({ name, category }) => ({
          name,
          category,
        })),
      },
      "name category"
    ).lean();

    const existingKeys = new Set(
      existingProducts.map(
        (product) => `${product.category}:${product.name}`
      )
    );

    const newProducts = seedProducts.filter(
      (product) =>
        !existingKeys.has(`${product.category}:${product.name}`)
    );

    if (newProducts.length === 0) {
      console.log("All seed products already exist. Nothing to add.");
      return;
    }

    await Product.insertMany(newProducts);

    console.log(`${newProducts.length} products added successfully.`);
    console.log(`${existingProducts.length} matching products already existed.`);
    console.log(`Total seed products configured: ${seedProducts.length}`);
  } catch (error) {
    console.error("Product seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

seedDatabase();
