import mongoose from "mongoose";
import { createModelFacade } from "../utils/memoryModel.js";

const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      default: "admin",
      enum: ["admin"]
    }
  },
  { timestamps: true }
);

const MongooseAdmin = mongoose.model("Admin", adminSchema);

export default createModelFacade(MongooseAdmin, "admins", (doc) => ({
  role: "admin",
  ...doc,
  username: String(doc.username || "").trim().toLowerCase()
}));
