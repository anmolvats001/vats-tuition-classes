import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import Student from "../models/Student.js";
import Update from "../models/Update.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateTrackClassSubjects } from "../constants/batches.js";
import {
  buildNotificationMessages,
  computeFeeStatus,
  generateReceiptNumber,
  generateRegistrationId,
  sanitizeStudent
} from "../utils/fees.js";
import { sendNotificationEmail } from "../utils/mailer.js";

const router = express.Router();

router.use(requireAdmin);

function generateReadablePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i += 1) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

router.get("/students", async (req, res, next) => {
  try {
    const { search, track, studentClass, enrollmentStatus, feeStatus } = req.query;
    const allStudentsRaw = await Student.find().sort({ createdAt: -1 });

    const allStudents = [];
    for (const doc of allStudentsRaw) {
      const computed = computeFeeStatus(doc);
      if (doc.feeStatus !== computed) {
        doc.feeStatus = computed;
        await doc.save();
      }
      allStudents.push(sanitizeStudent(doc));
    }

    let pendingVerificationsCount = 0;
    let totalCollected = 0;
    let totalPending = 0;
    let activeStudents = 0;

    for (const s of allStudents) {
      if (s.enrollmentStatus === "Active") activeStudents += 1;
      totalCollected += Number(s.amountPaid || 0);
      totalPending += Number(s.balanceDue || 0);
      const pendingPayments = (s.paymentHistory || []).filter(
        (p) => p.verificationStatus === "Pending Verification"
      );
      pendingVerificationsCount += pendingPayments.length;
    }

    const filtered = allStudents.filter((s) => {
      if (track && s.track !== track) return false;
      if (studentClass && s.studentClass !== studentClass) return false;
      if (enrollmentStatus && s.enrollmentStatus !== enrollmentStatus) return false;
      if (feeStatus && s.feeStatus !== feeStatus) return false;
      if (search && String(search).trim()) {
        const q = String(search).trim().toLowerCase();
        const hit =
          s.studentName.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q) ||
          s.parentPhone.toLowerCase().includes(q) ||
          s.registrationId.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return res.json({
      students: filtered,
      summary: {
        totalRegistered: allStudents.length,
        activeStudents,
        pendingVerificationsCount,
        totalCollected,
        totalPending
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/students/:id", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    const computed = computeFeeStatus(student);
    if (student.feeStatus !== computed) {
      student.feeStatus = computed;
      await student.save();
    }
    return res.json({ student: sanitizeStudent(student) });
  } catch (err) {
    return next(err);
  }
});

router.post("/students", async (req, res, next) => {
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
      enrollmentStatus,
      totalFee,
      dueDate,
      password,
      initialPaymentAmount,
      initialPaymentMode,
      initialPaymentUtr,
      initialPaymentNote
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

    const rawPassword = String(password || "").trim() || generateReadablePassword();
    if (rawPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const numericTotalFee = Number(totalFee || 0);
    if (!Number.isFinite(numericTotalFee) || numericTotalFee < 0) {
      return res.status(400).json({ message: "Total fee must be a valid non-negative number" });
    }

    const numericInitialPaid = Number(initialPaymentAmount || 0);
    if (!Number.isFinite(numericInitialPaid) || numericInitialPaid < 0) {
      return res.status(400).json({ message: "Initial payment must be a valid non-negative number" });
    }

    const registrationId = await generateRegistrationId();
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const paymentHistory = [];
    if (numericInitialPaid > 0) {
      const mode = initialPaymentMode === "Cash" ? "Cash" : "UPI";
      const receiptNumber = await generateReceiptNumber();
      paymentHistory.push({
        amount: numericInitialPaid,
        paidDate: new Date(),
        mode,
        utrNumber: mode === "UPI" ? String(initialPaymentUtr || "").trim() : "",
        verificationStatus: "Verified",
        rejectionReason: "",
        receiptNumber,
        note: String(initialPaymentNote || "Initial fee payment").trim(),
        submittedBy: "admin"
      });
    }

    const allowedStatuses = ["Pending", "Active", "Completed"];
    const chosenStatus = allowedStatuses.includes(enrollmentStatus) ? enrollmentStatus : "Active";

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
      registeredBy: "admin",
      enrollmentStatus: chosenStatus,
      totalFee: numericTotalFee,
      amountPaid: numericInitialPaid,
      dueDate: dueDate ? new Date(dueDate) : null,
      paymentHistory
    });

    student.feeStatus = computeFeeStatus(student);
    await student.save();

    return res.status(201).json({
      message: "Student registered successfully",
      student: sanitizeStudent(student),
      plainPassword: rawPassword
    });
  } catch (err) {
    return next(err);
  }
});

router.patch("/students/:id", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const {
      studentName,
      track,
      studentClass,
      subjects,
      parentName,
      parentPhone,
      email,
      schoolName,
      enrollmentStatus,
      totalFee,
      dueDate,
      newPassword
    } = req.body;

    const nextTrack = track !== undefined ? track : student.track;
    const nextClass = studentClass !== undefined ? studentClass : student.studentClass;
    const nextSubjects = subjects !== undefined ? subjects : student.subjects;

    const batchError = validateTrackClassSubjects(nextTrack, nextClass, nextSubjects);
    if (batchError) {
      return res.status(400).json({ message: batchError });
    }

    if (studentName !== undefined) {
      if (!String(studentName).trim()) {
        return res.status(400).json({ message: "Student full name cannot be empty" });
      }
      student.studentName = String(studentName).trim();
    }

    student.track = nextTrack;
    student.studentClass = nextClass;
    student.subjects = nextSubjects;

    if (parentName !== undefined) {
      if (!String(parentName).trim()) {
        return res.status(400).json({ message: "Parent name cannot be empty" });
      }
      student.parentName = String(parentName).trim();
    }

    if (parentPhone !== undefined) {
      const cleanPhone = String(parentPhone).replace(/\D/g, "");
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({ message: "Enter a valid 10-digit Indian mobile number" });
      }
      student.parentPhone = cleanPhone;
    }

    if (email !== undefined) {
      const cleanEmail = String(email).trim().toLowerCase();
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ message: "Enter a valid email address" });
      }
      student.email = cleanEmail;
    }

    if (schoolName !== undefined) {
      student.schoolName = String(schoolName).trim();
    }

    if (enrollmentStatus !== undefined) {
      if (!["Pending", "Active", "Completed"].includes(enrollmentStatus)) {
        return res.status(400).json({ message: "Invalid enrollment status" });
      }
      student.enrollmentStatus = enrollmentStatus;
    }

    if (totalFee !== undefined) {
      const numericFee = Number(totalFee);
      if (!Number.isFinite(numericFee) || numericFee < 0) {
        return res.status(400).json({ message: "Total fee must be a valid non-negative number" });
      }
      student.totalFee = numericFee;
    }

    if (dueDate !== undefined) {
      student.dueDate = dueDate ? new Date(dueDate) : null;
    }

    if (newPassword !== undefined && String(newPassword).trim()) {
      const pwd = String(newPassword).trim();
      if (pwd.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }
      student.passwordHash = await bcrypt.hash(pwd, 10);
    }

    student.feeStatus = computeFeeStatus(student);
    await student.save();

    return res.json({
      message: "Student updated successfully",
      student: sanitizeStudent(student)
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/students/:id/payments", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const { amount, mode, utrNumber, note, paidDate } = req.body;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "Payment amount must be greater than zero" });
    }

    const paymentMode = mode === "Cash" ? "Cash" : "UPI";
    const receiptNumber = await generateReceiptNumber();

    student.paymentHistory.push({
      amount: numericAmount,
      paidDate: paidDate ? new Date(paidDate) : new Date(),
      mode: paymentMode,
      utrNumber: paymentMode === "UPI" ? String(utrNumber || "").trim() : "",
      verificationStatus: "Verified",
      rejectionReason: "",
      receiptNumber,
      note: String(note || "").trim(),
      submittedBy: "admin"
    });

    student.amountPaid = Number(student.amountPaid || 0) + numericAmount;
    student.feeStatus = computeFeeStatus(student);
    await student.save();

    return res.status(201).json({
      message: `Payment recorded with receipt ${receiptNumber}`,
      receiptNumber,
      student: sanitizeStudent(student)
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/payments/pending", async (req, res, next) => {
  try {
    const students = await Student.find({
      "paymentHistory.verificationStatus": "Pending Verification"
    });

    const queue = [];
    for (const student of students) {
      for (const payment of student.paymentHistory) {
        if (payment.verificationStatus === "Pending Verification") {
          queue.push({
            studentId: student._id,
            registrationId: student.registrationId,
            studentName: student.studentName,
            studentClass: student.studentClass,
            track: student.track,
            parentName: student.parentName,
            parentPhone: student.parentPhone,
            email: student.email,
            paymentId: payment._id,
            amount: payment.amount,
            utrNumber: payment.utrNumber,
            note: payment.note,
            paidDate: payment.paidDate
          });
        }
      }
    }

    queue.sort((a, b) => new Date(b.paidDate) - new Date(a.paidDate));
    return res.json({ pendingPayments: queue });
  } catch (err) {
    return next(err);
  }
});

router.patch("/students/:studentId/payments/:paymentId", async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body;
    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ message: "Action must be approve or reject" });
    }

    const student = await Student.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const payment = student.paymentHistory.id(req.params.paymentId);
    if (!payment) {
      return res.status(404).json({ message: "Payment submission not found" });
    }

    if (payment.verificationStatus !== "Pending Verification") {
      return res.status(400).json({ message: "This payment has already been processed" });
    }

    if (action === "approve") {
      const receiptNumber = await generateReceiptNumber();
      payment.verificationStatus = "Verified";
      payment.rejectionReason = "";
      payment.receiptNumber = receiptNumber;
      student.amountPaid = Number(student.amountPaid || 0) + Number(payment.amount || 0);
      student.feeStatus = computeFeeStatus(student);
      await student.save();

      return res.json({
        message: `Payment approved and receipt ${receiptNumber} generated`,
        receiptNumber,
        student: sanitizeStudent(student)
      });
    }

    payment.verificationStatus = "Rejected";
    payment.rejectionReason =
      String(rejectionReason || "").trim() || "Transaction reference could not be verified";
    student.feeStatus = computeFeeStatus(student);
    await student.save();

    return res.json({
      message: "Payment submission rejected",
      student: sanitizeStudent(student)
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/students/:id/notify", async (req, res, next) => {
  try {
    const { type } = req.body;
    if (!["paid", "due"].includes(type)) {
      return res.status(400).json({ message: "Notification type must be paid or due" });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const { subject, text } = buildNotificationMessages(student, type);
    const emailResult = await sendNotificationEmail({
      to: student.email,
      subject,
      text
    });

    const whatsappUrl = `https://wa.me/91${student.parentPhone}?text=${encodeURIComponent(text)}`;

    return res.json({
      emailResult,
      whatsappUrl,
      message: text
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/students/:id", async (req, res, next) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.json({ message: "Student record deleted" });
  } catch (err) {
    return next(err);
  }
});

router.post("/updates", async (req, res, next) => {
  try {
    const { title, message, category, isPinned } = req.body;
    if (!title || !String(title).trim() || !message || !String(message).trim()) {
      return res.status(400).json({ message: "Headline and message are required" });
    }

    const update = await Update.create({
      title: String(title).trim(),
      message: String(message).trim(),
      category: category || "Batch Update",
      isPinned: Boolean(isPinned)
    });

    return res.status(201).json({ update });
  } catch (err) {
    return next(err);
  }
});

router.patch("/updates/:id", async (req, res, next) => {
  try {
    const update = await Update.findById(req.params.id);
    if (!update) {
      return res.status(404).json({ message: "Notice not found" });
    }

    const { title, message, category, isPinned } = req.body;
    if (title !== undefined) update.title = String(title).trim();
    if (message !== undefined) update.message = String(message).trim();
    if (category !== undefined) update.category = category;
    if (isPinned !== undefined) update.isPinned = Boolean(isPinned);

    await update.save();
    return res.json({ update });
  } catch (err) {
    return next(err);
  }
});

router.delete("/updates/:id", async (req, res, next) => {
  try {
    const deleted = await Update.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Notice not found" });
    }
    return res.json({ message: "Notice deleted" });
  } catch (err) {
    return next(err);
  }
});

export default router;
