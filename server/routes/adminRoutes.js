
import express from "express";
import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import bannerUpload from "../middleware/bannerUploadMiddleware.js";

import {
  getDashboardAnalytics,
} from "../controllers/admin/adminDashboardController.js";

import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/admin/adminProductController.js";

import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getAllReturnRequests,
  approveReturnRequest,
  rejectReturnRequest,
  confirmReturnCollection,
  creditReturnRefund,
} from "../controllers/admin/adminOrderController.js";

import {
  getAllCustomers,
} from "../controllers/admin/adminCustomerController.js";

import {
  getAllBanners,
  createBanner,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
} from "../controllers/admin/adminBannerController.js";

const router = express.Router();

router.use(adminAuthMiddleware);

// PRODUCT MANAGEMENT
router.get("/products", getAllProducts);
router.post("/products", upload.array("images", 5), addProduct);
router.put("/products/:id", upload.array("images", 5), updateProduct);
router.delete("/products/:id", deleteProduct);

// ORDER MANAGEMENT
router.get("/orders", getAllOrders);
router.get("/orders/:orderId", getOrderById);
router.put("/orders/:orderId/status", updateOrderStatus);

// CUSTOMER MANAGEMENT
router.get("/users", getAllCustomers);

// RETURN MANAGEMENT
router.get("/returns", getAllReturnRequests);
router.put("/returns/:orderId/approve", approveReturnRequest);
router.put("/returns/:orderId/reject", rejectReturnRequest);
router.put("/returns/:orderId/collect", confirmReturnCollection);
router.put("/returns/:orderId/refund", creditReturnRefund);

// BANNER MANAGEMENT
router.get("/banners", getAllBanners);
router.post("/banners", bannerUpload.single("image"), createBanner);
router.put("/banners/:id", bannerUpload.single("image"), updateBanner);
router.patch("/banners/:id/status", updateBannerStatus);
router.delete("/banners/:id", deleteBanner);

// DASHBOARD ANALYTICS
router.get("/dashboard/analytics", getDashboardAnalytics);

export default router;
