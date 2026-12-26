
import express from "express";
import { getActiveBanners } from "../controllers/user/bannerController.js";

const router = express.Router();

router.get("/", getActiveBanners);

export default router;
