import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import Update from "../models/Update.js";
import { computeFeeStatus, generateReceiptNumber, generateRegistrationId } from "./fees.js";

export async function ensureSeedData({ includeDemoStudents = false } = {}) {
  const username = (process.env.ADMIN_SEED_USERNAME || "admin").trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || "ChangeMe@2026";

  const existingAdmin = await Admin.findOne({ username });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 10);
    await Admin.create({
      username,
      passwordHash,
      role: "admin"
    });
  }

  const updateCount = await Update.countDocuments();
  if (updateCount === 0) {
    await Update.insertMany([
      {
        title: "Board Exam Rapid Batch starts 25 December (Class 10 Maths & Science, Class 12 Chemistry)",
        message:
          "Focused high-weightage syllabus completion, previous year board questions, and weekly board-pattern tests. Strictly for Class 10 and Class 12 students.",
        category: "Batch Update",
        isPinned: true
      },
      {
        title: "New Academic Session admissions opening for April (Class 1–12 & Coding)",
        message:
          "Enrollments open for Class 1–8 (All Subjects with Nitisha Vats), Class 9–10 Maths & Science, Class 11–12 Chemistry, and Coding batches (CS, DSA, Web Dev, Java & Spring Boot) with Anmol Vats.",
        category: "Admissions",
        isPinned: true
      }
    ]);
  }

  if (includeDemoStudents) {
    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      const demoPassHash = await bcrypt.hash("student123", 10);

      const reg1 = await generateRegistrationId();
      const rcpt1 = await generateReceiptNumber();
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);

      const s1 = new Student({
        registrationId: reg1,
        studentName: "Aarav Sharma",
        passwordHash: demoPassHash,
        role: "student",
        track: "Dec 25 Rapid Board Batch",
        studentClass: "Class 10",
        subjects: ["Mathematics", "Science"],
        parentName: "Rajesh Sharma",
        parentPhone: "9876543210",
        email: "rajesh.sharma@example.com",
        schoolName: "Dayawati Modi Public School",
        parentConsent: true,
        consentTimestamp: new Date(),
        registeredBy: "admin",
        enrollmentStatus: "Active",
        totalFee: 4500,
        amountPaid: 2000,
        dueDate: nextWeek,
        paymentHistory: [
          {
            amount: 2000,
            paidDate: new Date(),
            mode: "Cash",
            utrNumber: "",
            verificationStatus: "Verified",
            rejectionReason: "",
            receiptNumber: rcpt1,
            note: "First installment",
            submittedBy: "admin"
          }
        ]
      });
      s1.feeStatus = computeFeeStatus(s1);
      await s1.save();

      const reg2 = await generateRegistrationId();
      const tenDays = new Date();
      tenDays.setDate(tenDays.getDate() + 10);

      const s2 = new Student({
        registrationId: reg2,
        studentName: "Ananya Verma",
        passwordHash: demoPassHash,
        role: "student",
        track: "April New Session",
        studentClass: "Class 12",
        subjects: ["Chemistry"],
        parentName: "Sunita Verma",
        parentPhone: "9811223344",
        email: "",
        schoolName: "K.N. Modi Public School",
        parentConsent: true,
        consentTimestamp: new Date(),
        registeredBy: "self",
        enrollmentStatus: "Active",
        totalFee: 3000,
        amountPaid: 0,
        dueDate: tenDays,
        paymentHistory: [
          {
            amount: 3000,
            paidDate: new Date(),
            mode: "UPI",
            utrNumber: "412345678901",
            verificationStatus: "Pending Verification",
            rejectionReason: "",
            receiptNumber: "",
            note: "Paid via UPI QR",
            submittedBy: "student"
          }
        ]
      });
      s2.feeStatus = computeFeeStatus(s2);
      await s2.save();
    }
  }
}
