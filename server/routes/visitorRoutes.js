
import express from "express";
import { trackVisitor } from "../controllers/user/visitorController.js";

const router = express.Router();

router.post("/track", trackVisitor);

export default router;
