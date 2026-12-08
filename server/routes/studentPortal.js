import express from "express";
import Student from "../models/Student.js";
import { requireStudent } from "../middleware/auth.js";
import { computeFeeStatus, sanitizeStudent } from "../utils/fees.js";

const router = express.Router();

router.get("/me", requireStudent, async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student record not found" });
    }
    const recomputedStatus = computeFeeStatus(student);
    if (student.feeStatus !== recomputedStatus) {
      student.feeStatus = recomputedStatus;
      await student.save();
    }

    return res.json({
      student: sanitizeStudent(student),
      upiConfig: {
        vpa: (process.env.UPI_VPA || "").trim(),
        payeeName: (process.env.UPI_PAYEE_NAME || "Vats Tuition Classes").trim()
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/payments/submit", requireStudent, async (req, res, next) => {
  try {
    const { amount, utrNumber, note } = req.body;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "Enter a valid payment amount greater than zero" });
    }

    const cleanUtr = String(utrNumber || "").trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      return res.status(400).json({ message: "Enter a valid 12-digit UPI UTR / Transaction Reference ID" });
    }

    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ message: "Student record not found" });
    }

    const balanceDue = Math.max(0, Number(student.totalFee || 0) - Number(student.amountPaid || 0));
    if (balanceDue <= 0) {
      return res.status(400).json({ message: "There is no balance fee due on your account" });
    }
    if (numericAmount > balanceDue) {
      return res.status(400).json({
        message: `Submitted amount cannot exceed the current balance due of ₹${balanceDue}`
      });
    }

    const duplicate = await Student.findOne({
      paymentHistory: {
        $elemMatch: {
          utrNumber: cleanUtr,
          verificationStatus: { $in: ["Verified", "Pending Verification"] }
        }
      }
    });
    if (duplicate) {
      return res.status(409).json({
        message: "This 12-digit UTR number has already been submitted"
      });
    }

    student.paymentHistory.push({
      amount: numericAmount,
      paidDate: new Date(),
      mode: "UPI",
      utrNumber: cleanUtr,
      verificationStatus: "Pending Verification",
      rejectionReason: "",
      receiptNumber: "",
      note: String(note || "").trim(),
      submittedBy: "student"
    });
    student.feeStatus = computeFeeStatus(student);
    await student.save();

    return res.status(201).json({
      message: "Payment reference submitted for admin verification",
      student: sanitizeStudent(student)
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
