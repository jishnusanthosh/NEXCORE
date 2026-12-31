
import Visitor from "../../models/Visitor.js";

export const trackVisitor = async (req, res) => {
  try {
    const { visitorId, page, deviceType, newSession } = req.body;

    if (!visitorId) {
      return res.status(400).json({
        success: false,
        message: "Visitor ID is required",
      });
    }

    // Get today's date using Indian timezone
    const dateParts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const dateValues = {};

    dateParts.forEach((part) => {
      dateValues[part.type] = part.value;
    });

    const today = `${dateValues.year}-${dateValues.month}-${dateValues.day}`;

    const currentPage = page || "/";
    const currentDevice = deviceType || "Unknown";

    let visitor = await Visitor.findOne({ visitorId });

    // First-time visitor
    if (!visitor) {
      visitor = await Visitor.create({
        visitorId,
        firstVisit: new Date(),
        lastVisit: new Date(),
        totalVisits: 1,
        totalPageViews: 1,
        lastPage: currentPage,
        deviceType: currentDevice,
        visitDates: [today],
      });
    } else {
      // Update existing visitor
      visitor.lastVisit = new Date();
      visitor.lastPage = currentPage;
      visitor.totalPageViews += 1;
      visitor.deviceType = currentDevice;

      // Count a new browser session
      if (newSession) {
        visitor.totalVisits += 1;
      }

      // Store today's date only once per visitor
      if (!visitor.visitDates.includes(today)) {
        visitor.visitDates.push(today);
      }

      await visitor.save();
    }

    return res.status(200).json({
      success: true,
      message: "Visitor tracked successfully",
    });
  } catch (error) {
    console.error("Visitor tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to track visitor",
    });
  }
};
