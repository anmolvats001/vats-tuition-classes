import express from "express";
import Student from "../models/Student.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/:receiptNumber", requireAuth, async (req, res, next) => {
  try {
    const receiptNumber = String(req.params.receiptNumber || "").trim().toUpperCase();
    if (!receiptNumber) {
      return res.status(400).json({ message: "Receipt number is required" });
    }

    const student = await Student.findOne({
      paymentHistory: {
        $elemMatch: {
          receiptNumber,
          verificationStatus: "Verified"
        }
      }
    });

    if (!student) {
      return res.status(404).json({ message: "Verified receipt not found" });
    }

    if (req.user.role === "student" && String(student._id) !== String(req.user.id)) {
      return res.status(403).json({ message: "You do not have permission to view this receipt" });
    }

    const payment = student.paymentHistory.find(
      (p) => p.receiptNumber === receiptNumber && p.verificationStatus === "Verified"
    );

    const totalFee = Number(student.totalFee || 0);
    const amountPaid = Number(student.amountPaid || 0);
    const balanceDue = Math.max(0, totalFee - amountPaid);

    return res.json({
      receipt: {
        receiptNumber: payment.receiptNumber,
        amount: payment.amount,
        paidDate: payment.paidDate,
        mode: payment.mode,
        utrNumber: payment.utrNumber,
        note: payment.note,
        studentName: student.studentName,
        registrationId: student.registrationId,
        studentClass: student.studentClass,
        track: student.track,
        subjects: student.subjects,
        parentName: student.parentName,
        parentPhone: student.parentPhone,
        totalFee,
        amountPaid,
        balanceDue
      }
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
