import express from "express";
import Update from "../models/Update.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const updates = await Update.find().sort({ isPinned: -1, createdAt: -1 });
    return res.json({ updates });
  } catch (err) {
    return next(err);
  }
});

export default router;
