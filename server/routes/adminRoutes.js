
import express from "express";
import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/admin/adminProductController.js";

const router = express.Router();

router.use(adminAuthMiddleware);

router.get("/products", getAllProducts);
router.post("/products", upload.array("images", 5), addProduct);
router.put("/products/:id", upload.array("images", 5), updateProduct);
router.delete("/products/:id", deleteProduct);

export default router;
