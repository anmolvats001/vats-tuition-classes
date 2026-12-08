import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";
import { ensureSeedData } from "./utils/seedData.js";
import updatesRouter from "./routes/updates.js";
import authRouter from "./routes/auth.js";
import studentsRouter from "./routes/students.js";
import studentPortalRouter from "./routes/studentPortal.js";
import receiptsRouter from "./routes/receipts.js";
import adminRouter from "./routes/admin.js";

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || process.env.VERCEL) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", institute: "Vats Tuition Classes" });
});

app.use("/api", async (req, res, next) => {
  try {
    const { memoryMode } = await connectDatabase(process.env.MONGO_URI);
    if (memoryMode && !globalThis._vtcMemorySeeded) {
      await ensureSeedData({ includeDemoStudents: true });
      globalThis._vtcMemorySeeded = true;
    }
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use("/api/updates", updatesRouter);
app.use("/api/auth", authRouter);
app.use("/api/students", studentsRouter);
app.use("/api/student", studentPortalRouter);
app.use("/api/receipts", receiptsRouter);
app.use("/api/admin", adminRouter);

app.use((req, res) => {
  res.status(404).json({ message: "API route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error"
  });
});

const PORT = Number(process.env.PORT || 5000);

if (!process.env.VERCEL) {
  connectDatabase(process.env.MONGO_URI)
    .then(async ({ memoryMode }) => {
      if (memoryMode && !globalThis._vtcMemorySeeded) {
        await ensureSeedData({ includeDemoStudents: true });
        globalThis._vtcMemorySeeded = true;
        console.log("Running in local in-memory preview mode with seeded sample data");
      }
      app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Database connection failed:", err);
      process.exit(1);
    });
}

export default app;
