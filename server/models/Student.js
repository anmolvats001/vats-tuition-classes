import mongoose from "mongoose";
import { createModelFacade } from "../utils/memoryModel.js";

const paymentEntrySchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  paidDate: {
    type: Date,
    default: Date.now
  },
  mode: {
    type: String,
    required: true,
    enum: ["UPI", "Cash"]
  },
  utrNumber: {
    type: String,
    trim: true,
    default: ""
  },
  verificationStatus: {
    type: String,
    required: true,
    enum: ["Verified", "Pending Verification", "Rejected"],
    default: "Pending Verification"
  },
  rejectionReason: {
    type: String,
    trim: true,
    default: ""
  },
  receiptNumber: {
    type: String,
    trim: true,
    default: ""
  },
  note: {
    type: String,
    trim: true,
    default: ""
  },
  submittedBy: {
    type: String,
    required: true,
    enum: ["student", "admin"]
  }
});

const studentSchema = new mongoose.Schema({
  registrationId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  studentName: {
    type: String,
    required: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    default: "student",
    enum: ["student"]
  },
  track: {
    type: String,
    required: true,
    enum: ["Dec 25 Rapid Board Batch", "April New Session"]
  },
  studentClass: {
    type: String,
    required: true,
    enum: ["Class 1–8", "Class 9", "Class 10", "Class 11", "Class 12", "College/Coding"]
  },
  subjects: {
    type: [String],
    required: true,
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: "At least one subject is required"
    }
  },
  parentName: {
    type: String,
    required: true,
    trim: true
  },
  parentPhone: {
    type: String,
    required: true,
    trim: true,
    match: /^[6-9]\d{9}$/
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: ""
  },
  schoolName: {
    type: String,
    trim: true,
    default: ""
  },
  parentConsent: {
    type: Boolean,
    required: true
  },
  consentTimestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  registeredBy: {
    type: String,
    required: true,
    enum: ["self", "admin"],
    default: "self"
  },
  enrollmentStatus: {
    type: String,
    required: true,
    enum: ["Pending", "Active", "Completed"],
    default: "Pending"
  },
  totalFee: {
    type: Number,
    default: 0,
    min: 0
  },
  amountPaid: {
    type: Number,
    default: 0,
    min: 0
  },
  feeStatus: {
    type: String,
    required: true,
    enum: ["Paid", "Partial", "Due", "Overdue", "Verification Pending"],
    default: "Due"
  },
  dueDate: {
    type: Date,
    default: null
  },
  paymentHistory: {
    type: [paymentEntrySchema],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const MongooseStudent = mongoose.model("Student", studentSchema);

export default createModelFacade(MongooseStudent, "students", (doc) => ({
  role: "student",
  email: "",
  schoolName: "",
  registeredBy: "self",
  enrollmentStatus: "Pending",
  totalFee: 0,
  amountPaid: 0,
  feeStatus: "Due",
  dueDate: null,
  paymentHistory: [],
  createdAt: new Date(),
  ...doc,
  registrationId: String(doc.registrationId || "").trim().toUpperCase()
}));
