import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import api from "../api/client";
import {
  BATCH_CATALOG,
  TRACKS,
  formatDateIN,
  formatRupees
} from "../constants/batches";
import StatusBadge from "../components/StatusBadge";

export default function AdminStudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editForm, setEditForm] = useState({
    studentName: "",
    track: TRACKS[0],
    studentClass: "Class 10",
    subjects: [],
    parentName: "",
    parentPhone: "",
    email: "",
    schoolName: "",
    enrollmentStatus: "Pending",
    totalFee: "0",
    dueDate: "",
    newPassword: ""
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const [manualPay, setManualPay] = useState({
    amount: "",
    mode: "Cash",
    utrNumber: "",
    note: "",
    paidDate: ""
  });
  const [savingPay, setSavingPay] = useState(false);

  const loadStudent = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get(`/admin/students/${id}`);
      const s = data.student;
      setStudent(s);
      setEditForm({
        studentName: s.studentName || "",
        track: s.track,
        studentClass: s.studentClass,
        subjects: s.subjects || [],
        parentName: s.parentName || "",
        parentPhone: s.parentPhone || "",
        email: s.email || "",
        schoolName: s.schoolName || "",
        enrollmentStatus: s.enrollmentStatus || "Pending",
        totalFee: String(s.totalFee ?? 0),
        dueDate: s.dueDate ? new Date(s.dueDate).toISOString().slice(0, 10) : "",
        newPassword: ""
      });
    } catch (err) {
      setError(err.message || "Could not load student details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  function handleTrackChange(newTrack) {
    const classes = Object.keys(BATCH_CATALOG[newTrack]);
    const nextClass = classes.includes(editForm.studentClass) ? editForm.studentClass : classes[0];
    const allowedSubs = BATCH_CATALOG[newTrack][nextClass];
    const keptSubs = editForm.subjects.filter((sub) => allowedSubs.includes(sub));
    setEditForm((prev) => ({
      ...prev,
      track: newTrack,
      studentClass: nextClass,
      subjects: keptSubs.length > 0 ? keptSubs : [allowedSubs[0]]
    }));
  }

  function handleClassChange(newClass) {
    const allowedSubs = BATCH_CATALOG[editForm.track][newClass] || [];
    setEditForm((prev) => ({
      ...prev,
      studentClass: newClass,
      subjects: allowedSubs.length === 1 ? [allowedSubs[0]] : []
    }));
  }

  function toggleSubject(subject) {
    setEditForm((prev) => {
      const exists = prev.subjects.includes(subject);
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.filter((s) => s !== subject)
          : [...prev.subjects, subject]
      };
    });
  }

  async function handleSaveDetails(e) {
    e.preventDefault();
    setNotice("");
    setError("");
    if (editForm.subjects.length === 0) {
      setError("Select at least one subject");
      return;
    }
    setSavingEdit(true);
    try {
      const payload = {
        ...editForm,
        totalFee: Number(editForm.totalFee || 0),
        dueDate: editForm.dueDate || null
      };
      if (!payload.newPassword) delete payload.newPassword;
      const { data } = await api.patch(`/admin/students/${id}`, payload);
      setStudent(data.student);
      setEditForm((prev) => ({ ...prev, newPassword: "" }));
      setNotice(
        payload.newPassword
          ? "Student details updated and portal password reset."
          : "Student details updated."
      );
    } catch (err) {
      setError(err.message || "Could not update student");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleRecordPayment(e) {
    e.preventDefault();
    setNotice("");
    setError("");
    setSavingPay(true);
    try {
      const { data } = await api.post(`/admin/students/${id}/payments`, {
        amount: Number(manualPay.amount),
        mode: manualPay.mode,
        utrNumber: manualPay.utrNumber,
        note: manualPay.note,
        paidDate: manualPay.paidDate || undefined
      });
      setStudent(data.student);
      setManualPay({ amount: "", mode: "Cash", utrNumber: "", note: "", paidDate: "" });
      setNotice(`Payment recorded. Receipt ${data.receiptNumber} generated.`);
    } catch (err) {
      setError(err.message || "Failed to record payment");
    } finally {
      setSavingPay(false);
    }
  }

  async function handleVerifyAction(paymentId, action) {
    setNotice("");
    setError("");
    try {
      let rejectionReason = "";
      if (action === "reject") {
        rejectionReason = window.prompt("Reason for rejecting this UTR:") || "";
        if (!rejectionReason.trim()) return;
      }
      const { data } = await api.patch(`/admin/students/${id}/payments/${paymentId}`, {
        action,
        rejectionReason
      });
      setStudent(data.student);
      setNotice(data.message);
    } catch (err) {
      setError(err.message || "Payment update failed");
    }
  }

  async function handleNotify(type) {
    setNotice("");
    setError("");
    try {
      const { data } = await api.post(`/admin/students/${id}/notify`, { type });
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      setNotice(
        data.emailResult?.sent
          ? `Email sent (${data.emailResult.reason}) and WhatsApp opened.`
          : `WhatsApp opened. Email status: ${data.emailResult?.reason || "not sent"}.`
      );
    } catch (err) {
      setError(err.message || "Notification failed");
    }
  }

  if (loading) {
    return (
      <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
        Loading student details...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="space-y-4">
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error || "Student not found"}
        </div>
        <Link to="/admin" className="text-sm font-medium text-[#111111] underline">
          Back to Admin Dashboard
        </Link>
      </div>
    );
  }

  const availableClasses = Object.keys(BATCH_CATALOG[editForm.track]);
  const availableSubjects = BATCH_CATALOG[editForm.track][editForm.studentClass] || [];
  const sortedPayments = [...(student.paymentHistory || [])].sort(
    (a, b) => new Date(b.paidDate) - new Date(a.paidDate)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E0D8] pb-4">
        <div>
          <Link to="/admin" className="text-xs font-medium text-[#4B5563] underline">
            Back to Admin Dashboard
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
            {student.studentName}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            {student.registrationId} | Registered by {student.registeredBy} on{" "}
            {formatDateIN(student.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={student.enrollmentStatus} />
          <StatusBadge status={student.feeStatus} />
          <button
            type="button"
            onClick={() => handleNotify("paid")}
            className="rounded-[2px] border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
          >
            Notify Fee Paid
          </button>
          <button
            type="button"
            onClick={() => handleNotify("due")}
            className="rounded-[2px] border border-[#E2E0D8] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
          >
            Send Fee Due Reminder
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]">
          {error}
        </div>
      )}
      {notice && (
        <div className="border border-[#166534]/30 bg-[#F0FDF4] p-3.5 text-sm text-[#166534]">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Total Fee</p>
          <p className="mt-1 font-serif text-xl font-semibold text-[#111111]">
            {formatRupees(student.totalFee)}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Amount Paid</p>
          <p className="mt-1 font-serif text-xl font-semibold text-[#166534]">
            {formatRupees(student.amountPaid)}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Balance Due</p>
          <p className="mt-1 font-serif text-xl font-semibold text-[#991B1B]">
            {formatRupees(student.balanceDue)}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Parent Consent Recorded</p>
          <p className="mt-1 text-sm font-medium text-[#111111]">
            {student.parentConsent ? formatDateIN(student.consentTimestamp) : "No"}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <form
          onSubmit={handleSaveDetails}
          className="space-y-4 border border-[#E2E0D8] bg-[#FFFFFF] p-6"
        >
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Edit Student, Fee & Password Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">Student Name</label>
              <input
                type="text"
                required
                value={editForm.studentName}
                onChange={(e) => setEditForm({ ...editForm, studentName: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Enrollment Status
              </label>
              <select
                value={editForm.enrollmentStatus}
                onChange={(e) => setEditForm({ ...editForm, enrollmentStatus: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              >
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">Track</label>
              <select
                value={editForm.track}
                onChange={(e) => handleTrackChange(e.target.value)}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">Class</label>
              <select
                value={editForm.studentClass}
                onChange={(e) => handleClassChange(e.target.value)}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              >
                {availableClasses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111111]">Subjects</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {availableSubjects.map((sub) => (
                <label
                  key={sub}
                  className="flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={editForm.subjects.includes(sub)}
                    onChange={() => toggleSubject(sub)}
                    className="accent-[#111111]"
                  />
                  <span>{sub}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Parent / Guardian Name
              </label>
              <input
                type="text"
                required
                value={editForm.parentName}
                onChange={(e) => setEditForm({ ...editForm, parentName: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">Parent Phone</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={editForm.parentPhone}
                onChange={(e) =>
                  setEditForm({ ...editForm, parentPhone: e.target.value.replace(/\D/g, "") })
                }
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">Email</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">School / College</label>
              <input
                type="text"
                value={editForm.schoolName}
                onChange={(e) => setEditForm({ ...editForm, schoolName: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#111111]">Total Fee (₹)</label>
              <input
                type="number"
                min="0"
                value={editForm.totalFee}
                onChange={(e) => setEditForm({ ...editForm, totalFee: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">Due Date</label>
              <input
                type="date"
                value={editForm.dueDate}
                onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Reset Student Password
              </label>
              <input
                type="text"
                value={editForm.newPassword}
                onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                placeholder="Leave blank to keep"
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingEdit}
            className="rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2 text-sm font-medium text-[#FFFFFF]"
          >
            {savingEdit ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <form
          onSubmit={handleRecordPayment}
          className="h-fit space-y-4 border border-[#E2E0D8] bg-[#FFFFFF] p-6"
        >
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Record Manual Payment
          </h2>
          <p className="text-xs text-[#4B5563]">
            Use this for Cash payments at the centre or direct UPI receipts confirmed in your bank
            app. Generates a verified receipt immediately.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">Amount (₹) *</label>
              <input
                type="number"
                min="1"
                required
                value={manualPay.amount}
                onChange={(e) => setManualPay({ ...manualPay, amount: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">Payment Mode</label>
              <select
                value={manualPay.mode}
                onChange={(e) => setManualPay({ ...manualPay, mode: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">
                UTR Reference (Optional)
              </label>
              <input
                type="text"
                value={manualPay.utrNumber}
                onChange={(e) => setManualPay({ ...manualPay, utrNumber: e.target.value })}
                placeholder="12-digit UTR for UPI"
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111111]">Payment Date</label>
              <input
                type="date"
                value={manualPay.paidDate}
                onChange={(e) => setManualPay({ ...manualPay, paidDate: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111111]">Note (Optional)</label>
            <input
              type="text"
              value={manualPay.note}
              onChange={(e) => setManualPay({ ...manualPay, note: e.target.value })}
              placeholder="e.g. April installment"
              className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingPay}
            className="w-full rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
          >
            {savingPay ? "Recording..." : "Record Verified Payment"}
          </button>
        </form>
      </div>

      <section>
        <h2 className="mb-3 font-serif text-xl font-semibold text-[#111111]">
          Fee Ledger & QR Submissions
        </h2>
        <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Mode / UTR</th>
                <th className="px-4 py-3 font-semibold">Submitted By</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action / Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              {sortedPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[#4B5563]">
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                sortedPayments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 text-[#4B5563]">{formatDateIN(p.paidDate)}</td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">
                      {formatRupees(p.amount)}
                    </td>
                    <td className="px-4 py-3 text-[#4B5563]">
                      <div>
                        {p.mode} {p.utrNumber ? `(${p.utrNumber})` : ""}
                      </div>
                      {p.note && <div className="text-xs">{p.note}</div>}
                      {p.rejectionReason && (
                        <div className="text-xs text-[#991B1B]">
                          Reason: {p.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize text-[#4B5563]">{p.submittedBy}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.verificationStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.verificationStatus === "Pending Verification" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyAction(p._id, "approve")}
                            className="rounded-[2px] border border-[#166534] bg-[#166534] px-2.5 py-1 text-xs font-medium text-[#FFFFFF]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerifyAction(p._id, "reject")}
                            className="rounded-[2px] border border-[#991B1B]/40 px-2.5 py-1 text-xs font-medium text-[#991B1B]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : p.verificationStatus === "Verified" && p.receiptNumber ? (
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
    </div>
  );
}
