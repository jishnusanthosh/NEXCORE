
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
  blockUser,
  unblockUser,
} from "../controllers/admin/adminCustomerController.js";

import {
  getAllBanners,
  createBanner,
  updateBanner,
  updateBannerStatus,
  deleteBanner,
} from "../controllers/admin/adminBannerController.js";

import {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/admin/adminCategoryController.js";

const router = express.Router();

router.use(adminAuthMiddleware);

// PRODUCT MANAGEMENT
router.get("/products", getAllProducts);
router.post("/products", upload.array("images", 5), addProduct);
router.put("/products/:id", upload.array("images", 5), updateProduct);
router.delete("/products/:id", deleteProduct);

// CATEGORY MANAGEMENT
router.get("/categories", getAllCategories);
router.post("/categories", addCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

// ORDER MANAGEMENT
router.get("/orders", getAllOrders);
router.get("/orders/:orderId", getOrderById);
router.put("/orders/:orderId/status", updateOrderStatus);

// CUSTOMER MANAGEMENT
router.get("/users", getAllCustomers);
router.patch("/users/:id/block", blockUser);
router.patch("/users/:id/unblock", unblockUser);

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
