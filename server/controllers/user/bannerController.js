
import Banner from "../../models/Banner.js";

// GET ACTIVE BANNERS FOR HOME PAGE
export const getActiveBanners = async (req, res) => {
  try {
    const now = new Date();

    const allBanners = await Banner.find({
      isActive: true,
    }).sort({
      order: 1,
      createdAt: -1,
    });

    const banners = allBanners.filter((banner) => {
      // Normal banners without promotions
      if (!banner.promotionType || banner.promotionType === "none") {
        return true;
      }

      // Event and product promotions
      if (
        ["event", "product"].includes(banner.promotionType) &&
        banner.discountPercentage > 0 &&
        banner.discountStartDate &&
        banner.discountEndDate
      ) {
        const startDate = new Date(banner.discountStartDate);
        const endDate = new Date(banner.discountEndDate);

        // Include the complete ending date
        endDate.setUTCHours(23, 59, 59, 999);

        return now >= startDate && now <= endDate;
      }

      return false;
    });

    return res.status(200).json({
      success: true,
      count: banners.length,
      banners,
    });
  } catch (error) {
    console.error("GET ACTIVE BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch banners",
    });
  }
};
