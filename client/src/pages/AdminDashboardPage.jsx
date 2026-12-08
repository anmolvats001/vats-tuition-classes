import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api/client";
import {
  ALL_CLASSES,
  BATCH_CATALOG,
  TRACKS,
  formatDateIN,
  formatRupees
} from "../constants/batches";
import StatusBadge from "../components/StatusBadge";

const EMPTY_ADMIN_REG = {
  studentName: "",
  track: TRACKS[0],
  studentClass: "Class 10",
  subjects: ["Mathematics"],
  parentName: "",
  parentPhone: "",
  email: "",
  schoolName: "",
  enrollmentStatus: "Active",
  totalFee: "",
  dueDate: "",
  password: "",
  initialPaymentAmount: "",
  initialPaymentMode: "Cash",
  initialPaymentUtr: "",
  initialPaymentNote: ""
};

const EMPTY_NOTICE = {
  title: "",
  message: "",
  category: "Batch Update",
  isPinned: false
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({
    totalRegistered: 0,
    activeStudents: 0,
    pendingVerificationsCount: 0,
    totalCollected: 0,
    totalPending: 0
  });
  const [pendingPayments, setPendingPayments] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    track: "",
    studentClass: "",
    enrollmentStatus: "",
    feeStatus: ""
  });

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regForm, setRegForm] = useState(EMPTY_ADMIN_REG);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const [noticeForm, setNoticeForm] = useState(EMPTY_NOTICE);
  const [editingNoticeId, setEditingNoticeId] = useState(null);
  const [noticeSubmitting, setNoticeSubmitting] = useState(false);

  const loadAllData = useCallback(async () => {
    setError("");
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.track) params.track = filters.track;
      if (filters.studentClass) params.studentClass = filters.studentClass;
      if (filters.enrollmentStatus) params.enrollmentStatus = filters.enrollmentStatus;
      if (filters.feeStatus) params.feeStatus = filters.feeStatus;

      const [studentsRes, pendingRes, updatesRes] = await Promise.all([
        api.get("/admin/students", { params }),
        api.get("/admin/payments/pending"),
        api.get("/updates")
      ]);

      setStudents(studentsRes.data.students || []);
      setSummary(
        studentsRes.data.summary || {
          totalRegistered: 0,
          activeStudents: 0,
          pendingVerificationsCount: 0,
          totalCollected: 0,
          totalPending: 0
        }
      );
      setPendingPayments(pendingRes.data.pendingPayments || []);
      setUpdates(updatesRes.data.updates || []);
    } catch (err) {
      setError(err.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  function handleRegTrackChange(newTrack) {
    const classes = Object.keys(BATCH_CATALOG[newTrack]);
    const nextClass = classes[0];
    setRegForm((prev) => ({
      ...prev,
      track: newTrack,
      studentClass: nextClass,
      subjects: [BATCH_CATALOG[newTrack][nextClass][0]]
    }));
  }

  function handleRegClassChange(newClass) {
    const subs = BATCH_CATALOG[regForm.track][newClass] || [];
    setRegForm((prev) => ({
      ...prev,
      studentClass: newClass,
      subjects: subs.length === 1 ? [subs[0]] : []
    }));
  }

  function toggleRegSubject(subject) {
    setRegForm((prev) => {
      const exists = prev.subjects.includes(subject);
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.filter((s) => s !== subject)
          : [...prev.subjects, subject]
      };
    });
  }

  async function handleAdminRegister(e) {
    e.preventDefault();
    setRegError("");
    if (regForm.subjects.length === 0) {
      setRegError("Select at least one subject");
      return;
    }
    setRegSubmitting(true);
    try {
      const { data } = await api.post("/admin/students", regForm);
      setCreatedCredentials({
        registrationId: data.student.registrationId,
        studentName: data.student.studentName,
        parentPhone: data.student.parentPhone,
        password: data.plainPassword
      });
      setRegForm(EMPTY_ADMIN_REG);
      setShowRegisterModal(false);
      await loadAllData();
    } catch (err) {
      setRegError(err.message || "Failed to register student");
    } finally {
      setRegSubmitting(false);
    }
  }

  async function handleNotify(studentId, type) {
    setBanner(null);
    try {
      const { data } = await api.post(`/admin/students/${studentId}/notify`, { type });
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      setBanner({
        type: "info",
        text: data.emailResult?.sent
          ? `Email sent (${data.emailResult.reason}) and WhatsApp message prepared.`
          : `WhatsApp message opened. Email status: ${data.emailResult?.reason || "not sent"}.`,
        whatsappUrl: data.whatsappUrl
      });
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Could not prepare notification" });
    }
  }

  async function handleDeleteStudent() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/students/${deleteTarget._id}`);
      setDeleteTarget(null);
      setBanner({ type: "info", text: `Deleted student ${deleteTarget.studentName}` });
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Delete failed" });
    }
  }

  async function handleApprovePayment(item) {
    setBanner(null);
    try {
      const { data } = await api.patch(
        `/admin/students/${item.studentId}/payments/${item.paymentId}`,
        { action: "approve" }
      );
      setBanner({
        type: "info",
        text: `Approved ${formatRupees(item.amount)} for ${item.studentName}. Receipt ${data.receiptNumber} generated.`,
        notifyStudentId: item.studentId
      });
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Approval failed" });
    }
  }

  async function handleRejectPayment(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      await api.patch(
        `/admin/students/${rejectTarget.studentId}/payments/${rejectTarget.paymentId}`,
        { action: "reject", rejectionReason: rejectReason.trim() }
      );
      setRejectTarget(null);
      setRejectReason("");
      setBanner({ type: "info", text: "Payment submission marked as Rejected." });
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Rejection failed" });
    }
  }

  async function handleNoticeSubmit(e) {
    e.preventDefault();
    setNoticeSubmitting(true);
    setBanner(null);
    try {
      if (editingNoticeId) {
        await api.patch(`/admin/updates/${editingNoticeId}`, noticeForm);
        setBanner({ type: "info", text: "Notice updated." });
      } else {
        await api.post("/admin/updates", noticeForm);
        setBanner({ type: "info", text: "New notice published." });
      }
      setNoticeForm(EMPTY_NOTICE);
      setEditingNoticeId(null);
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Could not save notice" });
    } finally {
      setNoticeSubmitting(false);
    }
  }

  async function handleTogglePin(notice) {
    try {
      await api.patch(`/admin/updates/${notice._id}`, { isPinned: !notice.isPinned });
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Could not update pin status" });
    }
  }

  async function handleDeleteNotice(id) {
    try {
      await api.delete(`/admin/updates/${id}`);
      await loadAllData();
    } catch (err) {
      setBanner({ type: "error", text: err.message || "Could not delete notice" });
    }
  }

  const regClasses = Object.keys(BATCH_CATALOG[regForm.track]);
  const regSubjects = BATCH_CATALOG[regForm.track][regForm.studentClass] || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E0D8] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
            Administration
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#111111]">
            Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowRegisterModal(true);
            setRegError("");
          }}
          className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A]"
        >
          Register New Student
        </button>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Total Registered</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#111111]">
            {summary.totalRegistered}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Active Students</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#111111]">
            {summary.activeStudents}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Pending QR Verifications</p>
          <p
            className={`mt-1 font-serif text-2xl font-semibold ${
              summary.pendingVerificationsCount > 0 ? "text-[#B8860B]" : "text-[#111111]"
            }`}
          >
            {summary.pendingVerificationsCount}
          </p>
        </div>
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-4">
          <p className="text-xs text-[#4B5563]">Total Fees Collected</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#166534]">
            {formatRupees(summary.totalCollected)}
          </p>
        </div>
        <div className="col-span-2 border border-[#E2E0D8] bg-[#FFFFFF] p-4 sm:col-span-1">
          <p className="text-xs text-[#4B5563]">Total Pending / Overdue</p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#991B1B]">
            {formatRupees(summary.totalPending)}
          </p>
        </div>
      </section>

      {createdCredentials && (
        <div className="border border-[#166534]/40 bg-[#F0FDF4] p-4 text-sm text-[#111111]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-[#166534]">
                Student Created — Share Login Details
              </p>
              <p className="mt-1">
                Student: <strong>{createdCredentials.studentName}</strong> | Registration ID:{" "}
                <strong>{createdCredentials.registrationId}</strong> | Phone:{" "}
                <strong>{createdCredentials.parentPhone}</strong> | Portal Password:{" "}
                <code className="border border-[#166534]/30 bg-[#FFFFFF] px-1.5 py-0.5 font-semibold">
                  {createdCredentials.password}
                </code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatedCredentials(null)}
              className="text-xs underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {banner && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border p-3.5 text-sm ${
            banner.type === "error"
              ? "border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B]"
              : "border-[#E2E0D8] bg-[#FFFFFF] text-[#111111]"
          }`}
        >
          <span>{banner.text}</span>
          <div className="flex items-center gap-3">
            {banner.notifyStudentId && (
              <button
                type="button"
                onClick={() => handleNotify(banner.notifyStudentId, "paid")}
                className="rounded-[2px] border border-[#111111] bg-[#111111] px-3 py-1 text-xs font-medium text-[#FFFFFF]"
              >
                Send Paid Confirmation (Email + WhatsApp)
              </button>
            )}
            {banner.whatsappUrl && (
              <a
                href={banner.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium underline"
              >
                Open WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs text-[#4B5563] underline"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap border-b border-[#E2E0D8]">
        <button
          type="button"
          onClick={() => setActiveTab("students")}
          className={`px-4 py-2.5 text-sm font-medium ${
            activeTab === "students"
              ? "border-b-2 border-[#111111] text-[#111111]"
              : "text-[#4B5563] hover:text-[#111111]"
          }`}
        >
          Students & Direct Registration
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("verifications")}
          className={`px-4 py-2.5 text-sm font-medium ${
            activeTab === "verifications"
              ? "border-b-2 border-[#111111] text-[#111111]"
              : "text-[#4B5563] hover:text-[#111111]"
          }`}
        >
          Pending UPI QR Verifications ({pendingPayments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("updates")}
          className={`px-4 py-2.5 text-sm font-medium ${
            activeTab === "updates"
              ? "border-b-2 border-[#111111] text-[#111111]"
              : "text-[#4B5563] hover:text-[#111111]"
          }`}
        >
          Manage Current Updates ({updates.length})
        </button>
      </div>

      {error && (
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {activeTab === "students" && (
        <section className="space-y-4">
          <div className="grid gap-3 border border-[#E2E0D8] bg-[#FFFFFF] p-4 sm:grid-cols-5">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search name, parent, phone, Reg ID"
              className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none sm:col-span-2"
            />
            <select
              value={filters.track}
              onChange={(e) => setFilters({ ...filters, track: e.target.value })}
              className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111]"
            >
              <option value="">All Tracks</option>
              {TRACKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              value={filters.studentClass}
              onChange={(e) => setFilters({ ...filters, studentClass: e.target.value })}
              className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111]"
            >
              <option value="">All Classes</option>
              {ALL_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={filters.enrollmentStatus}
                onChange={(e) => setFilters({ ...filters, enrollmentStatus: e.target.value })}
                className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-2 text-xs text-[#111111]"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
              <select
                value={filters.feeStatus}
                onChange={(e) => setFilters({ ...filters, feeStatus: e.target.value })}
                className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-2 text-xs text-[#111111]"
              >
                <option value="">All Fees</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Due">Due</option>
                <option value="Overdue">Overdue</option>
                <option value="Verification Pending">Verification Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                  <th className="px-3 py-3 font-semibold">Reg ID / Student</th>
                  <th className="px-3 py-3 font-semibold">Batch & Class</th>
                  <th className="px-3 py-3 font-semibold">Parent / Phone</th>
                  <th className="px-3 py-3 font-semibold">Fee Summary</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E0D8]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[#4B5563]">
                      Loading students...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[#4B5563]">
                      No matching students found.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s._id}>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-[#111111]">{s.studentName}</div>
                        <div className="text-xs text-[#4B5563]">{s.registrationId}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-[#111111]">{s.studentClass}</div>
                        <div className="text-xs text-[#4B5563]">
                          {s.subjects.join(", ")} ({s.track})
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-[#111111]">{s.parentName}</div>
                        <div className="text-xs text-[#4B5563]">{s.parentPhone}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-[#111111]">
                          Paid {formatRupees(s.amountPaid)} / {formatRupees(s.totalFee)}
                        </div>
                        <div className="text-xs text-[#4B5563]">
                          Due: {formatRupees(s.balanceDue)}
                          {s.dueDate ? ` (${formatDateIN(s.dueDate)})` : ""}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={s.enrollmentStatus} />
                          <StatusBadge status={s.feeStatus} />
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link
                            to={`/admin/students/${s._id}`}
                            className="rounded-[2px] border border-[#111111] px-2.5 py-1 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                          >
                            View Full Details
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleNotify(s._id, "paid")}
                            className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#111111] hover:border-[#111111]"
                          >
                            Notify Paid
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNotify(s._id, "due")}
                            className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#111111] hover:border-[#111111]"
                          >
                            Due Reminder
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(s)}
                            className="rounded-[2px] border border-[#991B1B]/30 px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "verifications" && (
        <section className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 font-semibold">Student & Class</th>
                <th className="px-4 py-3 font-semibold">Claimed Amount</th>
                <th className="px-4 py-3 font-semibold">12-Digit UTR Reference</th>
                <th className="px-4 py-3 font-semibold text-right">Verification Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              {pendingPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#4B5563]">
                    No UPI QR payments pending verification.
                  </td>
                </tr>
              ) : (
                pendingPayments.map((item) => (
                  <tr key={item.paymentId}>
                    <td className="px-4 py-3 text-xs text-[#4B5563]">
                      {formatDateIN(item.paidDate)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/students/${item.studentId}`}
                        className="font-semibold text-[#111111] underline"
                      >
                        {item.studentName}
                      </Link>
                      <div className="text-xs text-[#4B5563]">
                        {item.registrationId} | {item.studentClass}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">
                      {formatRupees(item.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <code className="border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-0.5 text-xs font-semibold text-[#111111]">
                        {item.utrNumber}
                      </code>
                      {item.note && <div className="mt-1 text-xs text-[#4B5563]">{item.note}</div>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleApprovePayment(item)}
                          className="rounded-[2px] border border-[#166534] bg-[#166534] px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
                        >
                          Verify & Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(item);
                            setRejectReason("");
                          }}
                          className="rounded-[2px] border border-[#991B1B]/40 px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {activeTab === "updates" && (
        <section className="grid gap-8 md:grid-cols-[360px_1fr]">
          <form
            onSubmit={handleNoticeSubmit}
            className="h-fit space-y-4 border border-[#E2E0D8] bg-[#FFFFFF] p-5"
          >
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              {editingNoticeId ? "Edit Notice" : "Publish New Notice"}
            </h2>
            <div>
              <label className="block text-sm font-medium text-[#111111]">Category</label>
              <select
                value={noticeForm.category}
                onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111]"
              >
                <option value="Batch Update">Batch Update</option>
                <option value="Test Schedule">Test Schedule</option>
                <option value="Holiday">Holiday</option>
                <option value="Admissions">Admissions</option>
                <option value="General">General</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111111]">Headline</label>
              <input
                type="text"
                required
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                placeholder="Notice headline"
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111111]">Message</label>
              <textarea
                rows={4}
                required
                value={noticeForm.message}
                onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
                placeholder="Short factual notice for parents and students"
                className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111]"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-[#111111]">
              <input
                type="checkbox"
                checked={noticeForm.isPinned}
                onChange={(e) => setNoticeForm({ ...noticeForm, isPinned: e.target.checked })}
                className="h-4 w-4 accent-[#111111]"
              />
              <span>Pin notice to top</span>
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={noticeSubmitting}
                className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
              >
                {editingNoticeId ? "Save Changes" : "Publish Notice"}
              </button>
              {editingNoticeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoticeId(null);
                    setNoticeForm(EMPTY_NOTICE);
                  }}
                  className="rounded-[2px] border border-[#E2E0D8] px-4 py-2 text-sm text-[#4B5563]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="divide-y divide-[#E2E0D8] border border-[#E2E0D8] bg-[#FFFFFF]">
            {updates.length === 0 ? (
              <div className="p-6 text-sm text-[#4B5563]">No notices posted yet.</div>
            ) : (
              updates.map((u) => (
                <div key={u._id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#4B5563]">
                      <span>{formatDateIN(u.createdAt)}</span>
                      <span>|</span>
                      <span className="font-medium text-[#111111]">{u.category}</span>
                      {u.isPinned && (
                        <span className="rounded-[2px] border border-[#B8860B]/40 bg-[#FEFCE8] px-2 py-0.5 text-[#854D0E]">
                          Pinned
                        </span>
                      )}
                    </div>
                    <div className="flex gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(u)}
                        className="underline hover:text-[#111111]"
                      >
                        {u.isPinned ? "Unpin" : "Pin"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoticeId(u._id);
                          setNoticeForm({
                            title: u.title,
                            message: u.message,
                            category: u.category,
                            isPinned: u.isPinned
                          });
                        }}
                        className="underline hover:text-[#111111]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNotice(u._id)}
                        className="text-[#991B1B] underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#111111]">
                    {u.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#4B5563]">{u.message}</p>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#111111] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between border-b border-[#E2E0D8] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#111111]">
                Admin Direct Student Registration
              </h2>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="text-sm text-[#4B5563] underline"
              >
                Close
              </button>
            </div>

            {regError && (
              <div className="mt-4 border border-[#991B1B]/40 bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
                {regError}
              </div>
            )}

            <form onSubmit={handleAdminRegister} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.studentName}
                    onChange={(e) => setRegForm({ ...regForm, studentName: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Enrollment Status
                  </label>
                  <select
                    value={regForm.enrollmentStatus}
                    onChange={(e) => setRegForm({ ...regForm, enrollmentStatus: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#111111]">Track *</label>
                  <select
                    value={regForm.track}
                    onChange={(e) => handleRegTrackChange(e.target.value)}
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
                  <label className="block text-xs font-medium text-[#111111]">Class *</label>
                  <select
                    value={regForm.studentClass}
                    onChange={(e) => handleRegClassChange(e.target.value)}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    {regClasses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111111]">Subjects *</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {regSubjects.map((sub) => (
                    <label
                      key={sub}
                      className="flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={regForm.subjects.includes(sub)}
                        onChange={() => toggleRegSubject(sub)}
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
                    Parent / Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.parentName}
                    onChange={(e) => setRegForm({ ...regForm, parentName: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Parent WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={regForm.parentPhone}
                    onChange={(e) =>
                      setRegForm({ ...regForm, parentPhone: e.target.value.replace(/\D/g, "") })
                    }
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    School / College (Optional)
                  </label>
                  <input
                    type="text"
                    value={regForm.schoolName}
                    onChange={(e) => setRegForm({ ...regForm, schoolName: e.target.value })}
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
                    value={regForm.totalFee}
                    onChange={(e) => setRegForm({ ...regForm, totalFee: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111111]">Due Date</label>
                  <input
                    type="date"
                    value={regForm.dueDate}
                    onChange={(e) => setRegForm({ ...regForm, dueDate: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Portal Password (Auto if blank)
                  </label>
                  <input
                    type="text"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    placeholder="Min 6 chars or leave blank"
                    className="mt-1 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-[#E2E0D8] pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                  Optional Initial Payment
                </p>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <input
                    type="number"
                    min="0"
                    value={regForm.initialPaymentAmount}
                    onChange={(e) =>
                      setRegForm({ ...regForm, initialPaymentAmount: e.target.value })
                    }
                    placeholder="Amount (₹)"
                    className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                  <select
                    value={regForm.initialPaymentMode}
                    onChange={(e) =>
                      setRegForm({ ...regForm, initialPaymentMode: e.target.value })
                    }
                    className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                  </select>
                  <input
                    type="text"
                    value={regForm.initialPaymentUtr}
                    onChange={(e) => setRegForm({ ...regForm, initialPaymentUtr: e.target.value })}
                    placeholder="UTR (if UPI)"
                    className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="rounded-[2px] border border-[#E2E0D8] px-4 py-2 text-sm text-[#4B5563]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2 text-sm font-medium text-[#FFFFFF]"
                >
                  {regSubmitting ? "Saving..." : "Create Student Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/50 p-4">
          <div className="w-full max-w-md border border-[#111111] bg-[#FFFFFF] p-6">
            <h2 className="font-serif text-xl font-semibold text-[#111111]">Delete Student</h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Are you sure you want to permanently remove{" "}
              <strong className="text-[#111111]">{deleteTarget.studentName}</strong> (
              {deleteTarget.registrationId})? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-[2px] border border-[#E2E0D8] px-4 py-2 text-sm text-[#4B5563]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteStudent}
                className="rounded-[2px] border border-[#991B1B] bg-[#991B1B] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/50 p-4">
          <form
            onSubmit={handleRejectPayment}
            className="w-full max-w-md border border-[#111111] bg-[#FFFFFF] p-6"
          >
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              Reject UPI Payment Submission
            </h2>
            <p className="mt-2 text-sm text-[#4B5563]">
              Student: {rejectTarget.studentName} ({rejectTarget.registrationId}) | UTR:{" "}
              {rejectTarget.utrNumber}
            </p>
            <div className="mt-4">
              <label className="block text-sm font-medium text-[#111111]">
                Reason shown on Student Dashboard
              </label>
              <input
                type="text"
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. UTR not found in bank statement"
                className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-[2px] border border-[#E2E0D8] px-4 py-2 text-sm text-[#4B5563]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-[2px] border border-[#991B1B] bg-[#991B1B] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
