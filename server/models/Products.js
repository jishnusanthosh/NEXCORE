
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "CPU",
        "GPU",
        "Motherboard",
        "RAM",
        "Storage",
        "Power Supply",
        "Cabinet",
        "Cooler",
        "Monitor",
        "Keyboard",
        "Mouse",
        "Headset",
        "Console",
        "Controller",
        "Speaker",
        "Streaming Gear",
        "Gaming Laptop",
      ],
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Discount information
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    discountStartDate: {
      type: Date,
      default: null,
    },
    discountEndDate: {
      type: Date,
      default: null,
    },
    discountEvent: {
      type: String,
      default: "",
      trim: true,
    },
    discountBanner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Banner",
      default: null,
    },

    // Product compatibility information
    compatibility: {
      socket: {
        type: String,
        default: "",
        trim: true,
      },
      supportedSockets: {
        type: [String],
        default: [],
      },
      ramType: {
        type: String,
        default: "",
        trim: true,
      },
      supportedRamTypes: {
        type: [String],
        default: [],
      },
      formFactor: {
        type: String,
        default: "",
        trim: true,
      },
      supportedFormFactors: {
        type: [String],
        default: [],
      },
      gpuLength: {
        type: Number,
        default: 0,
      },
      maxGpuLength: {
        type: Number,
        default: 0,
      },
      wattage: {
        type: Number,
        default: 0,
      },
      requiredWattage: {
        type: Number,
        default: 0,
      },
      coolerHeight: {
        type: Number,
        default: 0,
      },
      maxCoolerHeight: {
        type: Number,
        default: 0,
      },
    },

    images: {
      type: [String],
      required: true,
      validate: {
        validator: (images) =>
          images.length >= 1 && images.length <= 5,
        message: "A product must have between 1 and 5 images",
      },
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);

export default Product;
