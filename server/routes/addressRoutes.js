
import express from "express";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/user/addressController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getAddresses);
router.post("/add", addAddress);
router.put("/update/:addressId", updateAddress);
router.delete("/delete/:addressId", deleteAddress);

export default router;
