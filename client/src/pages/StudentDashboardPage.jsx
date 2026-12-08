import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import QRCode from "react-qr-code";
import api from "../api/client";
import { formatDateIN, formatRupees } from "../constants/batches";
import StatusBadge from "../components/StatusBadge";

export default function StudentDashboardPage() {
  const [student, setStudent] = useState(null);
  const [upiConfig, setUpiConfig] = useState({ vpa: "", payeeName: "Vats Tuition Classes" });
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [payAmount, setPayAmount] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [payNote, setPayNote] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [copiedVpa, setCopiedVpa] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [meRes, updatesRes] = await Promise.all([api.get("/student/me"), api.get("/updates")]);
      const s = meRes.data.student;
      setStudent(s);
      setUpiConfig(meRes.data.upiConfig || { vpa: "", payeeName: "Vats Tuition Classes" });
      setPayAmount(s.balanceDue > 0 ? String(s.balanceDue) : "");
      setUpdates((updatesRes.data.updates || []).slice(0, 4));
    } catch (err) {
      setError(err.message || "Could not load student dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCopyVpa() {
    if (!upiConfig.vpa) return;
    try {
      await navigator.clipboard.writeText(upiConfig.vpa);
      setCopiedVpa(true);
      setTimeout(() => setCopiedVpa(false), 2000);
    } catch {
      setCopiedVpa(false);
    }
  }

  async function handlePaymentSubmit(e) {
    e.preventDefault();
    setPaymentError("");
    setPaymentMessage("");

    const numericAmount = Number(payAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPaymentError("Enter a valid payment amount");
      return;
    }
    if (!/^\d{12}$/.test(utrNumber.trim())) {
      setPaymentError("Enter a valid 12-digit UPI UTR / Transaction Reference ID");
      return;
    }

    setSubmittingPayment(true);
    try {
      const { data } = await api.post("/student/payments/submit", {
        amount: numericAmount,
        utrNumber: utrNumber.trim(),
        note: payNote.trim()
      });
      setStudent(data.student);
      setUtrNumber("");
      setPayNote("");
      setPayAmount(data.student.balanceDue > 0 ? String(data.student.balanceDue) : "");
      setPaymentMessage(
        "Payment reference recorded as Pending Verification. Your receipt will be generated once verified by Admin."
      );
    } catch (err) {
      setPaymentError(err.message || "Could not submit payment reference");
    } finally {
      setSubmittingPayment(false);
    }
  }

  if (loading) {
    return (
      <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
        Loading student dashboard...
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
        {error || "Unable to load student profile"}
      </div>
    );
  }

  const balanceDue = Number(student.balanceDue || 0);
  const upiUri =
    balanceDue > 0 && upiConfig.vpa
      ? `upi://pay?pa=${encodeURIComponent(upiConfig.vpa)}&pn=${encodeURIComponent(
          upiConfig.payeeName || "Vats Tuition Classes"
        )}&am=${balanceDue.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
          `Fee ${student.registrationId}`
        )}`
      : "";

  const sortedPayments = [...(student.paymentHistory || [])].sort(
    (a, b) => new Date(b.paidDate) - new Date(a.paidDate)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E0D8] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
            Student Portal
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#111111]">
            {student.studentName}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Registration ID: <strong className="text-[#111111]">{student.registrationId}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#4B5563]">Enrollment:</span>
          <StatusBadge status={student.enrollmentStatus} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="border border-[#E2E0D8] bg-[#FFFFFF] p-5">
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Student & Batch Summary
          </h2>
          <dl className="mt-4 divide-y divide-[#E2E0D8] text-sm">
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[#4B5563]">Track</dt>
              <dd className="text-right font-medium text-[#111111]">{student.track}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[#4B5563]">Class</dt>
              <dd className="text-right font-medium text-[#111111]">{student.studentClass}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[#4B5563]">Subjects</dt>
              <dd className="text-right font-medium text-[#111111]">
                {student.subjects.join(", ")}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-[#4B5563]">Parent / Guardian</dt>
              <dd className="text-right text-[#111111]">
                {student.parentName} ({student.parentPhone})
              </dd>
            </div>
            {student.schoolName && (
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#4B5563]">School / College</dt>
                <dd className="text-right text-[#111111]">{student.schoolName}</dd>
              </div>
            )}
            {student.email && (
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#4B5563]">Email</dt>
                <dd className="text-right text-[#111111]">{student.email}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="border border-[#E2E0D8] bg-[#FFFFFF] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              Fee Status Overview
            </h2>
            <StatusBadge status={student.feeStatus} />
          </div>
          <dl className="mt-4 divide-y divide-[#E2E0D8] text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#4B5563]">Total Fee</dt>
              <dd className="font-semibold text-[#111111]">{formatRupees(student.totalFee)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#4B5563]">Amount Paid (Verified)</dt>
              <dd className="font-semibold text-[#166534]">{formatRupees(student.amountPaid)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#4B5563]">Balance Due</dt>
              <dd
                className={`font-semibold ${
                  balanceDue > 0 ? "text-[#991B1B]" : "text-[#111111]"
                }`}
              >
                {formatRupees(balanceDue)}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#4B5563]">Next Due Date</dt>
              <dd className="text-[#111111]">{formatDateIN(student.dueDate)}</dd>
            </div>
          </dl>
          {student.totalFee === 0 && (
            <p className="mt-3 border-t border-[#E2E0D8] pt-3 text-xs text-[#4B5563]">
              Your batch fee will appear here once confirmed and updated by the institute admin.
            </p>
          )}
        </section>
      </div>

      {balanceDue > 0 && (
        <section className="border border-[#E2E0D8] bg-[#FFFFFF] p-6">
          <div className="border-b border-[#E2E0D8] pb-3">
            <h2 className="font-serif text-2xl font-semibold text-[#111111]">
              Pay Due Fee via UPI QR
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Scan the QR code below using any UPI app, then submit the 12-digit UTR / Transaction
              Reference ID for verification.
            </p>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-[240px_1fr]">
            <div className="flex flex-col items-center border border-[#E2E0D8] bg-[#FAF9F6] p-4 text-center">
              {upiUri ? (
                <>
                  <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-3">
                    <QRCode value={upiUri} size={180} level="M" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#111111]">
                    {formatRupees(balanceDue)}
                  </p>
                  <p className="text-xs text-[#4B5563]">
                    Payee: {upiConfig.payeeName || "Vats Tuition Classes"}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <code className="border border-[#E2E0D8] bg-[#FFFFFF] px-2 py-0.5 text-[#111111]">
                      {upiConfig.vpa}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyVpa}
                      className="underline hover:text-[#111111]"
                    >
                      {copiedVpa ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <a
                    href={upiUri}
                    className="mt-3 inline-block w-full rounded-[2px] border border-[#111111] bg-[#111111] px-3 py-2 text-xs font-medium text-[#FFFFFF]"
                  >
                    Open in UPI App
                  </a>
                </>
              ) : (
                <p className="py-8 text-xs text-[#991B1B]">
                  UPI ID is not configured on the server yet. Please pay in person or contact the
                  institute.
                </p>
              )}
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <h3 className="font-serif text-lg font-semibold text-[#111111]">
                Submit Payment Reference
              </h3>
              {paymentError && (
                <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
                  {paymentError}
                </div>
              )}
              {paymentMessage && (
                <div className="border border-[#166534]/30 bg-[#F0FDF4] p-3 text-sm text-[#166534]">
                  {paymentMessage}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#111111]">
                    Amount Paid (₹) <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={balanceDue}
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111111]">
                    12-Digit UPI UTR / Reference ID <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value.replace(/\D/g, ""))}
                    placeholder="e.g. 412345678901"
                    className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111111]">
                  Payment Note (Optional)
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="e.g. Paid via Google Pay by father"
                  className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingPayment}
                className="rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A] disabled:opacity-60"
              >
                {submittingPayment ? "Submitting..." : "Submit UTR for Verification"}
              </button>
            </form>
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-serif text-2xl font-semibold text-[#111111]">
          Payment History & Receipts
        </h2>
        <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Mode</th>
                <th className="px-4 py-3 font-semibold">UTR / Reference</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              {sortedPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[#4B5563]">
                    No payment records yet.
                  </td>
                </tr>
              ) : (
                sortedPayments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 text-[#4B5563]">{formatDateIN(p.paidDate)}</td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {formatRupees(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-[#4B5563]">{p.mode}</td>
                    <td className="px-4 py-3 text-[#4B5563]">
                      {p.utrNumber || "—"}
                      {p.note && <div className="text-xs text-[#4B5563]">{p.note}</div>}
                      {p.verificationStatus === "Rejected" && p.rejectionReason && (
                        <div className="mt-1 text-xs text-[#991B1B]">
                          Reason: {p.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.verificationStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.verificationStatus === "Verified" && p.receiptNumber ? (
                        <Link
                          to={`/receipt/${p.receiptNumber}`}
                          className="font-medium text-[#111111] underline"
                        >
                          View / Print ({p.receiptNumber})
                        </Link>
                      ) : (
                        <span className="text-xs text-[#4B5563]">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {updates.length > 0 && (
        <section>
          <h2 className="mb-3 font-serif text-xl font-semibold text-[#111111]">
            Recent Institute Notices
          </h2>
          <div className="divide-y divide-[#E2E0D8] border border-[#E2E0D8] bg-[#FFFFFF]">
            {updates.map((u) => (
              <div key={u._id} className="p-4">
                <div className="flex items-center gap-2 text-xs text-[#4B5563]">
                  <span>{formatDateIN(u.createdAt)}</span>
                  <span>|</span>
                  <span className="font-medium text-[#111111]">{u.category}</span>
                </div>
                <p className="mt-1 font-serif text-base font-semibold text-[#111111]">{u.title}</p>
                <p className="mt-0.5 text-sm text-[#4B5563]">{u.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
