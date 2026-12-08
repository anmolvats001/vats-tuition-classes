import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { ensureSeedData } from "./utils/seedData.js";

dotenv.config();

async function seed() {
  const { memoryMode } = await connectDatabase(process.env.MONGO_URI);
  await ensureSeedData({ includeDemoStudents: memoryMode });
  console.log("Seed completed successfully");
  if (!memoryMode) {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
