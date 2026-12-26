
import express from "express";
import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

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
} from "../controllers/admin/adminOrderController.js";

import {
  getAllCustomers,
} from "../controllers/admin/adminCustomerController.js";


import {
  getAllReturnRequests,
  approveReturnRequest,
  rejectReturnRequest,
} from "../controllers/admin/adminOrderController.js";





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

export default router;
