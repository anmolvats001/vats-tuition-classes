import Counter from "../models/Counter.js";

export async function generateRegistrationId() {
  const year = new Date().getFullYear();
  const counterId = `reg-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const padded = String(counter.seq).padStart(3, "0");
  return `VTC-${year}-${padded}`;
}

export async function generateReceiptNumber() {
  const year = new Date().getFullYear();
  const counterId = `rcpt-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const padded = String(counter.seq).padStart(3, "0");
  return `RCPT-${year}-${padded}`;
}

export function computeFeeStatus(student) {
  const totalFee = Number(student.totalFee || 0);
  const amountPaid = Number(student.amountPaid || 0);
  const balanceDue = Math.max(0, totalFee - amountPaid);
  const hasPendingPayment = Array.isArray(student.paymentHistory)
    ? student.paymentHistory.some((p) => p.verificationStatus === "Pending Verification")
    : false;

  if (hasPendingPayment && balanceDue > 0) {
    return "Verification Pending";
  }
  if (totalFee <= 0) {
    return "Due";
  }
  if (amountPaid >= totalFee) {
    return "Paid";
  }
  if (student.dueDate) {
    const due = new Date(student.dueDate);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (due < todayStart) {
      return "Overdue";
    }
  }
  if (amountPaid > 0) {
    return "Partial";
  }
  return "Due";
}

export function formatIndianDate(dateValue) {
  if (!dateValue) return "N/A";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export function formatRupees(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function sanitizeStudent(studentDoc) {
  const obj = typeof studentDoc.toObject === "function" ? studentDoc.toObject() : { ...studentDoc };
  delete obj.passwordHash;
  const totalFee = Number(obj.totalFee || 0);
  const amountPaid = Number(obj.amountPaid || 0);
  obj.balanceDue = Math.max(0, totalFee - amountPaid);
  obj.feeStatus = computeFeeStatus(obj);
  return obj;
}

export function buildNotificationMessages(student, type) {
  const totalFee = Number(student.totalFee || 0);
  const amountPaid = Number(student.amountPaid || 0);
  const balanceDue = Math.max(0, totalFee - amountPaid);
  const verifiedPayments = (student.paymentHistory || []).filter(
    (p) => p.verificationStatus === "Verified"
  );
  const latestVerified = verifiedPayments.length > 0
    ? verifiedPayments[verifiedPayments.length - 1]
    : null;

  if (type === "paid") {
    const paidAmount = latestVerified ? latestVerified.amount : amountPaid;
    const receiptRef = latestVerified?.receiptNumber || "Recorded";
    const paidOn = latestVerified ? formatIndianDate(latestVerified.paidDate) : formatIndianDate(new Date());
    const subject = `Fee Payment Confirmation - ${student.studentName} (${student.registrationId})`;
    const text = [
      `Namaste ${student.parentName} ji,`,
      ``,
      `We confirm receipt of tuition fee for ${student.studentName} (${student.registrationId}, ${student.studentClass}).`,
      `Amount Paid: ${formatRupees(paidAmount)}`,
      `Receipt No.: ${receiptRef}`,
      `Date: ${paidOn}`,
      `Remaining Balance: ${formatRupees(balanceDue)}`,
      ``,
      `Regards,`,
      `Vats Tuition Classes, Bhrampuri, Modinagar`
    ].join("\n");
    return { subject, text };
  }

  const dueStr = student.dueDate ? formatIndianDate(student.dueDate) : "at your earliest convenience";
  const subject = `Fee Due Reminder - ${student.studentName} (${student.registrationId})`;
  const text = [
    `Namaste ${student.parentName} ji,`,
    ``,
    `This is a gentle reminder regarding the pending tuition fee for ${student.studentName} (${student.registrationId}, ${student.studentClass}).`,
    `Total Fee: ${formatRupees(totalFee)}`,
    `Amount Paid: ${formatRupees(amountPaid)}`,
    `Pending Balance: ${formatRupees(balanceDue)}`,
    `Due Date: ${dueStr}`,
    ``,
    `You may pay via UPI QR from the Student Portal or in person at our centre.`,
    ``,
    `Regards,`,
    `Vats Tuition Classes, Bhrampuri, Modinagar`
  ].join("\n");
  return { subject, text };
}
