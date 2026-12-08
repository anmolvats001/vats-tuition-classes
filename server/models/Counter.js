import mongoose from "mongoose";
import { createModelFacade } from "../utils/memoryModel.js";

const counterSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
  seq: {
    type: Number,
    default: 0
  }
});

const MongooseCounter = mongoose.model("Counter", counterSchema);

export default createModelFacade(MongooseCounter, "counters");
