import express from "express";
import bcrypt from "bcryptjs";
import Student from "../models/Student.js";
import { getTeacherContactForClass, validateTrackClassSubjects } from "../constants/batches.js";
import { computeFeeStatus, generateRegistrationId, sanitizeStudent } from "../utils/fees.js";

const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const {
      studentName,
      track,
      studentClass,
      subjects,
      parentName,
      parentPhone,
      email,
      schoolName,
      password,
      confirmPassword,
      parentConsent
    } = req.body;

    if (!studentName || !String(studentName).trim()) {
      return res.status(400).json({ message: "Student full name is required" });
    }

    const batchError = validateTrackClassSubjects(track, studentClass, subjects);
    if (batchError) {
      return res.status(400).json({ message: batchError });
    }

    if (!parentName || !String(parentName).trim()) {
      return res.status(400).json({ message: "Parent or guardian name is required" });
    }

    const cleanPhone = String(parentPhone || "").replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ message: "Enter a valid 10-digit Indian mobile number" });
    }

    const cleanEmail = String(email || "").trim().toLowerCase();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (parentConsent !== true) {
      return res.status(400).json({
        message: "Parent or guardian consent is required to complete registration"
      });
    }

    const registrationId = await generateRegistrationId();
    const passwordHash = await bcrypt.hash(String(password), 10);

    const student = new Student({
      registrationId,
      studentName: String(studentName).trim(),
      passwordHash,
      role: "student",
      track,
      studentClass,
      subjects,
      parentName: String(parentName).trim(),
      parentPhone: cleanPhone,
      email: cleanEmail,
      schoolName: String(schoolName || "").trim(),
      parentConsent: true,
      consentTimestamp: new Date(),
      registeredBy: "self",
      enrollmentStatus: "Pending",
      totalFee: 0,
      amountPaid: 0,
      dueDate: null,
      paymentHistory: []
    });
    student.feeStatus = computeFeeStatus(student);

    await student.save();

    const teacherContact = getTeacherContactForClass(studentClass);

    return res.status(201).json({
      message: "Registration submitted successfully",
      student: sanitizeStudent(student),
      teacherContact
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
