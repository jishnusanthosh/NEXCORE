
import mongoose from "mongoose";

const visitorSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
    },

    firstVisit: {
      type: Date,
      default: Date.now,
    },

    lastVisit: {
      type: Date,
      default: Date.now,
    },

    totalVisits: {
      type: Number,
      default: 1,
    },

    totalPageViews: {
      type: Number,
      default: 1,
    },

    lastPage: {
      type: String,
      default: "/",
    },

    deviceType: {
      type: String,
      enum: ["Mobile", "Tablet", "Desktop", "Unknown"],
      default: "Unknown",
    },

    visitDates: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Visitor =
  mongoose.models.Visitor ||
  mongoose.model("Visitor", visitorSchema);

export default Visitor;
