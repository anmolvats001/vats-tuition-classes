import mongoose from "mongoose";

let memoryMode = false;

export function isMemoryMode() {
  return memoryMode;
}

export async function connectDatabase(mongoUri) {
  const cleanUri = String(mongoUri || "").trim();
  if (!cleanUri || cleanUri === "memory" || process.env.USE_IN_MEMORY_DB === "true") {
    memoryMode = true;
    return { memoryMode: true };
  }
  memoryMode = false;
  if (mongoose.connection.readyState === 1) {
    return { memoryMode: false };
  }
  if (!globalThis._vtcMongoPromise) {
    globalThis._vtcMongoPromise = mongoose.connect(cleanUri).catch((err) => {
      globalThis._vtcMongoPromise = null;
      throw err;
    });
  }
  await globalThis._vtcMongoPromise;
  return { memoryMode: false };
}
