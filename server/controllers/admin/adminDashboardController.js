
import Order from "../../models/Order.js";
import User from "../../models/User.js";
import Product from "../../models/Products.js";
import Visitor from "../../models/Visitor.js";

// Get date in Indian timezone
const getIndiaDate = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
};

// Convert an Indian calendar date into a Date object
const getIndiaDateStart = (date) => {
  return new Date(`${date}T00:00:00+05:30`);
};

// Get previous calendar date
const getPreviousDate = (date, days) => {
  const [year, month, day] = date.split("-").map(Number);

  const previous = new Date(
    Date.UTC(year, month - 1, day - days)
  );

  return previous.toISOString().slice(0, 10);
};

// Get dashboard date filter
const getDateFilter = (query) => {
  const today = getIndiaDate();

  let startDate;
  let endDate;

  if (query.startDate || query.endDate) {
    startDate = query.startDate || "2000-01-01";
    endDate = query.endDate || today;
  } else {
    const period = query.period || "30";

    if (period === "all") {
      return {
        startDate: null,
        endDate: null,
      };
    }

    const days = [7, 30, 90, 365].includes(Number(period))
      ? Number(period)
      : 30;

    startDate = getPreviousDate(today, days - 1);
    endDate = today;
  }

  return {
    startDate,
    endDate,
  };
};

// Create date query
const getDateQuery = (startDate, endDate) => {
  if (!startDate && !endDate) {
    return {};
  }

  return {
    createdAt: {
      ...(startDate && {
        $gte: getIndiaDateStart(startDate),
      }),
      ...(endDate && {
        $lte: new Date(
          `${endDate}T23:59:59.999+05:30`
        ),
      }),
    },
  };
};

// Main dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = getDateFilter(req.query);

    const today = getIndiaDate();

    const dateQuery = getDateQuery(startDate, endDate);

    const paidOrderMatch = {
      ...dateQuery,
      paymentStatus: "Paid",
    };

    const revenueOrderMatch = {
      ...dateQuery,
      paymentStatus: {
        $in: ["Paid", "Refunded"],
      },
    };

    // Revenue calculation after refunds
    const revenuePipeline = [
      {
        $match: revenueOrderMatch,
      },
      {
        $project: {
          netRevenue: {
            $max: [
              {
                $subtract: [
                  "$totalAmount",
                  { $ifNull: ["$refundAmount", 0] },
                ],
              },
              0,
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$netRevenue" },
        },
      },
    ];

    // Sales graph
    const salesGraphPipeline = [
      {
        $match: revenueOrderMatch,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          revenue: {
            $sum: {
              $max: [
                {
                  $subtract: [
                    "$totalAmount",
                    { $ifNull: ["$refundAmount", 0] },
                  ],
                },
                0,
              ],
            },
          },
          orders: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    // Order status statistics
    const orderStatusPipeline = [
      {
        $match: dateQuery,
      },
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ];

    // Payment status statistics
    const paymentStatusPipeline = [
      {
        $match: dateQuery,
      },
      {
        $group: {
          _id: "$paymentStatus",
          count: { $sum: 1 },
          amount: { $sum: "$totalAmount" },
        },
      },
    ];

    // Payment method statistics
    const paymentMethodPipeline = [
      {
        $match: {
          ...dateQuery,
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: "$paymentMethod",
          count: { $sum: 1 },
          amount: { $sum: "$totalAmount" },
        },
      },
    ];

    // Order graph
    const orderGraphPipeline = [
      {
        $match: dateQuery,
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          orders: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    // Customer registration graph
    const customerGraphPipeline = [
      {
        $match: {
          role: "user",
          ...dateQuery,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Kolkata",
            },
          },
          customers: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    // Visitor graph
    const visitorMatch = {};

    if (startDate || endDate) {
      visitorMatch.visitDates = {
        $elemMatch: {
          ...(startDate && { $gte: startDate }),
          ...(endDate && { $lte: endDate }),
        },
      };
    }

    const visitorGraphPipeline = [
      {
        $match: visitorMatch,
      },
      {
        $unwind: "$visitDates",
      },
      {
        $match: {
          ...(startDate && {
            visitDates: { $gte: startDate },
          }),
          ...(endDate && {
            visitDates: { $lte: endDate },
          }),
        },
      },
      {
        $group: {
          _id: "$visitDates",
          visitors: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ];

    // Best-selling products
    const topProductsPipeline = [
      {
        $match: paidOrderMatch,
      },
      {
        $unwind: "$items",
      },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          quantitySold: {
            $sum: "$items.quantity",
          },
          sales: {
            $sum: {
              $multiply: [
                "$items.price",
                "$items.quantity",
              ],
            },
          },
        },
      },
      {
        $sort: {
          quantitySold: -1,
        },
      },
      {
        $limit: 10,
      },
      {
        $lookup: {
          from: Product.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          quantitySold: 1,
          sales: 1,
          category: "$product.category",
          stock: "$product.stock",
        },
      },
    ];

    // Category sales
    const categorySalesPipeline = [
      {
        $match: paidOrderMatch,
      },
      {
        $unwind: "$items",
      },
      {
        $lookup: {
          from: Product.collection.name,
          localField: "items.product",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        $group: {
          _id: "$product.category",
          quantitySold: {
            $sum: "$items.quantity",
          },
          sales: {
            $sum: {
              $multiply: [
                "$items.price",
                "$items.quantity",
              ],
            },
          },
        },
      },
      {
        $sort: {
          sales: -1,
        },
      },
    ];

    // Today's unique visitors
    const todayVisitorsQuery = {
      visitDates: today,
    };

    // Returning visitors
    const returningVisitorsQuery = {
      visitDates: {
        $exists: true,
        $ne: [],
      },
      $expr: {
        $gt: [
          { $size: "$visitDates" },
          1,
        ],
      },
    };

    // Run dashboard queries together
    const [
      totalProducts,
      activeProducts,
      totalCustomers,
      newCustomers,
      totalOrders,
      paidOrders,
      revenueResult,
      salesGraph,
      orderStatus,
      paymentStatus,
      paymentMethods,
      orderGraph,
      customerGraph,
      totalVisitors,
      todayVisitors,
      returningVisitors,
      visitorGraph,
      pageViewsResult,
      topProducts,
      categorySales,
      recentOrders,
      lowStockProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),

      User.countDocuments({ role: "user" }),
      User.countDocuments({
        role: "user",
        ...dateQuery,
      }),

      Order.countDocuments(dateQuery),
      Order.countDocuments(paidOrderMatch),

      Order.aggregate(revenuePipeline),
      Order.aggregate(salesGraphPipeline),
      Order.aggregate(orderStatusPipeline),
      Order.aggregate(paymentStatusPipeline),
      Order.aggregate(paymentMethodPipeline),
      Order.aggregate(orderGraphPipeline),
      User.aggregate(customerGraphPipeline),

      Visitor.countDocuments(),
      Visitor.countDocuments(todayVisitorsQuery),
      Visitor.countDocuments(returningVisitorsQuery),

      Visitor.aggregate(visitorGraphPipeline),

      Visitor.aggregate([
        {
          $group: {
            _id: null,
            totalPageViews: {
              $sum: "$totalPageViews",
            },
          },
        },
      ]),

      Order.aggregate(topProductsPipeline),
      Order.aggregate(categorySalesPipeline),

      Order.find(dateQuery)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(10)
        .select(
          "user items totalAmount paymentStatus orderStatus createdAt"
        )
        .lean(),

      Product.find({
        stock: { $lte: 5 },
        isActive: true,
      })
        .select("name brand stock price images")
        .sort({ stock: 1 })
        .limit(10)
        .lean(),
    ]);

    // Format payment statistics
    const paymentStatusData = {
      Pending: 0,
      Paid: 0,
      Failed: 0,
      Refunded: 0,
    };

    paymentStatus.forEach((item) => {
      paymentStatusData[item._id] = item.count;
    });

    // Format order status statistics
    const orderStatusData = {};

    orderStatus.forEach((item) => {
      orderStatusData[item._id] = item.count;
    });

    // Calculate revenue
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Calculate total page views
    const totalPageViews =
      pageViewsResult[0]?.totalPageViews || 0;

    return res.status(200).json({
      success: true,

      filters: {
        startDate,
        endDate,
      },

      overview: {
        totalRevenue,
        totalOrders,
        paidOrders,
        totalCustomers,
        newCustomers,
        totalVisitors,
        todayVisitors,
        returningVisitors,
        totalProducts,
        activeProducts,
        totalPageViews,
      },

      sales: {
        revenueGraph: salesGraph,
        categorySales,
      },

      orders: {
        orderStatus: orderStatusData,
        orderGraph,
      },

      payments: {
        paymentStatus: paymentStatusData,
        paymentMethods,
      },

      customers: {
        registrationGraph: customerGraph,
      },

      visitors: {
        visitorGraph,
      },

      products: {
        topSelling: topProducts,
        lowStock: lowStockProducts,
      },

      recentOrders,
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard analytics",
    });
  }
};
