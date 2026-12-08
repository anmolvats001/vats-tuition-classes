import mongoose from "mongoose";
import { createModelFacade } from "../utils/memoryModel.js";

const updateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ["Batch Update", "Test Schedule", "Holiday", "Admissions", "General"],
    default: "Batch Update"
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const MongooseUpdate = mongoose.model("Update", updateSchema);

export default createModelFacade(MongooseUpdate, "updates", (doc) => ({
  category: "Batch Update",
  isPinned: false,
  createdAt: new Date(),
  ...doc
}));
