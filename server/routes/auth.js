import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import { sanitizeStudent } from "../utils/fees.js";

const router = express.Router();

function normalizePhoneInput(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

router.post("/student-login", async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: "Registration ID or phone number and password are required" });
    }

    const trimmed = String(identifier).trim();
    const upperRegId = trimmed.toUpperCase();
    const normalizedPhone = normalizePhoneInput(trimmed);

    let candidates = [];
    if (upperRegId.startsWith("VTC-")) {
      const byId = await Student.findOne({ registrationId: upperRegId });
      if (byId) candidates = [byId];
    } else if (/^[6-9]\d{9}$/.test(normalizedPhone)) {
      candidates = await Student.find({ parentPhone: normalizedPhone });
    } else {
      const byId = await Student.findOne({ registrationId: upperRegId });
      if (byId) candidates = [byId];
    }

    if (candidates.length === 0) {
      return res.status(401).json({ message: "Invalid Registration ID, phone number, or password" });
    }

    const matched = [];
    for (const candidate of candidates) {
      const ok = await bcrypt.compare(String(password), candidate.passwordHash);
      if (ok) {
        matched.push(candidate);
      }
    }

    if (matched.length === 0) {
      return res.status(401).json({ message: "Invalid Registration ID, phone number, or password" });
    }

    if (matched.length > 1) {
      return res.status(409).json({
        message: "Multiple student accounts share this phone number. Please log in using your Registration ID."
      });
    }

    const student = matched[0];
    const token = jwt.sign(
      {
        id: student._id.toString(),
        role: "student",
        registrationId: student.registrationId
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: student._id,
        role: "student",
        registrationId: student.registrationId,
        studentName: student.studentName
      },
      student: sanitizeStudent(student)
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/admin-login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const admin = await Admin.findOne({ username: String(username).trim().toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const ok = await bcrypt.compare(String(password), admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: "admin",
        username: admin.username
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: admin._id,
        role: "admin",
        username: admin.username
      }
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
