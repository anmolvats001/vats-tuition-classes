import { useState } from "react";
import { Link } from "react-router";
import api from "../api/client";
import { BATCH_CATALOG, TRACKS, getTeacherForClass } from "../constants/batches";

export default function RegisterPage() {
  const [form, setForm] = useState({
    studentName: "",
    track: TRACKS[0],
    studentClass: "Class 10",
    subjects: ["Mathematics"],
    parentName: "",
    parentPhone: "",
    email: "",
    schoolName: "",
    password: "",
    confirmPassword: "",
    parentConsent: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const availableClasses = Object.keys(BATCH_CATALOG[form.track]);
  const availableSubjects = BATCH_CATALOG[form.track][form.studentClass] || [];

  function handleTrackChange(newTrack) {
    const nextClasses = Object.keys(BATCH_CATALOG[newTrack]);
    const nextClass = nextClasses[0];
    const nextSubjects = [BATCH_CATALOG[newTrack][nextClass][0]];
    setForm((prev) => ({
      ...prev,
      track: newTrack,
      studentClass: nextClass,
      subjects: nextSubjects
    }));
  }

  function handleClassChange(newClass) {
    const nextSubjects = BATCH_CATALOG[form.track][newClass] || [];
    setForm((prev) => ({
      ...prev,
      studentClass: newClass,
      subjects: nextSubjects.length === 1 ? [nextSubjects[0]] : []
    }));
  }

  function toggleSubject(subject) {
    setForm((prev) => {
      const exists = prev.subjects.includes(subject);
      const updated = exists
        ? prev.subjects.filter((s) => s !== subject)
        : [...prev.subjects, subject];
      return { ...prev, subjects: updated };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.subjects.length === 0) {
      setError("Please select at least one subject or batch");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.parentPhone.trim())) {
      setError("Enter a valid 10-digit Indian WhatsApp mobile number");
      return;
    }
    if (form.password.length < 6) {
      setError("Student portal password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Password and Confirm Password do not match");
      return;
    }
    if (!form.parentConsent) {
      setError("Parent or guardian consent is required before submitting");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/students/register", {
        ...form,
        parentPhone: form.parentPhone.trim()
      });
      setResult(data);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const { student } = result;
    const teacher = getTeacherForClass(student.studentClass);
    const whatsappMessage = [
      `Namaste ${teacher.name} ji,`,
      `I have completed registration at Vats Tuition Classes.`,
      `Registration ID: ${student.registrationId}`,
      `Student: ${student.studentName}`,
      `Track: ${student.track}`,
      `Class: ${student.studentClass}`,
      `Subjects: ${student.subjects.join(", ")}`,
      `Parent: ${student.parentName} (${student.parentPhone})`
    ].join("\n");
    const whatsappHref = `https://wa.me/${teacher.whatsapp}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

    return (
      <div className="mx-auto max-w-2xl border border-[#E2E0D8] bg-[#FFFFFF] p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#166534]">
          Registration Submitted
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
          Registration ID: {student.registrationId}
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Save your Registration ID. You can log in to the Student Portal immediately using your
          Registration ID or registered phone number and your password.
        </p>

        <dl className="mt-6 divide-y divide-[#E2E0D8] border border-[#E2E0D8] bg-[#FAF9F6] text-sm">
          <div className="grid grid-cols-3 px-4 py-2.5">
            <dt className="font-medium text-[#4B5563]">Student Name</dt>
            <dd className="col-span-2 font-medium text-[#111111]">{student.studentName}</dd>
          </div>
          <div className="grid grid-cols-3 px-4 py-2.5">
            <dt className="font-medium text-[#4B5563]">Batch Track</dt>
            <dd className="col-span-2 text-[#111111]">{student.track}</dd>
          </div>
          <div className="grid grid-cols-3 px-4 py-2.5">
            <dt className="font-medium text-[#4B5563]">Class</dt>
            <dd className="col-span-2 text-[#111111]">{student.studentClass}</dd>
          </div>
          <div className="grid grid-cols-3 px-4 py-2.5">
            <dt className="font-medium text-[#4B5563]">Subjects</dt>
            <dd className="col-span-2 text-[#111111]">{student.subjects.join(", ")}</dd>
          </div>
          <div className="grid grid-cols-3 px-4 py-2.5">
            <dt className="font-medium text-[#4B5563]">Parent / Phone</dt>
            <dd className="col-span-2 text-[#111111]">
              {student.parentName} ({student.parentPhone})
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/login"
            className="rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2.5 text-sm font-medium text-[#FFFFFF]"
          >
            Go to Student Login
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="rounded-[2px] border border-[#111111] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#111111] hover:bg-[#FAF9F6]"
          >
            Confirm on WhatsApp ({teacher.name})
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="border-b border-[#E2E0D8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
          Direct Student Registration
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
          Register for a Batch
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          No prior login required. Fill in student and parent details below to generate your
          Registration ID and create your Student Portal login.
        </p>
      </div>

      {error && (
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border border-[#E2E0D8] bg-[#FFFFFF] p-6"
      >
        <div>
          <label className="block text-sm font-medium text-[#111111]">
            Student Full Name <span className="text-[#991B1B]">*</span>
          </label>
          <input
            type="text"
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="e.g. Aarav Sharma"
            className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Batch Track <span className="text-[#991B1B]">*</span>
            </label>
            <select
              value={form.track}
              onChange={(e) => handleTrackChange(e.target.value)}
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              {TRACKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {form.track === "Dec 25 Rapid Board Batch" && (
              <p className="mt-1 text-xs text-[#991B1B]">
                Strictly Class 10 and Class 12 board students only.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Class / Program <span className="text-[#991B1B]">*</span>
            </label>
            <select
              value={form.studentClass}
              onChange={(e) => handleClassChange(e.target.value)}
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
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
          <label className="block text-sm font-medium text-[#111111]">
            Subject / Batch Selection <span className="text-[#991B1B]">*</span>
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {availableSubjects.map((subj) => {
              const checked = form.subjects.includes(subj);
              return (
                <label
                  key={subj}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[2px] border px-3 py-2 text-sm ${
                    checked
                      ? "border-[#111111] bg-[#FAF9F6] font-medium text-[#111111]"
                      : "border-[#E2E0D8] bg-[#FFFFFF] text-[#4B5563]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSubject(subj)}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  <span>{subj}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Parent / Guardian Name <span className="text-[#991B1B]">*</span>
            </label>
            <input
              type="text"
              required
              value={form.parentName}
              onChange={(e) => setForm({ ...form, parentName: e.target.value })}
              placeholder="e.g. Rajesh Sharma"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Parent / Guardian WhatsApp Number <span className="text-[#991B1B]">*</span>
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={form.parentPhone}
              onChange={(e) =>
                setForm({ ...form, parentPhone: e.target.value.replace(/\D/g, "") })
              }
              placeholder="10-digit mobile number"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#4B5563]">
              Also works as your Student Portal login identifier.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="For automated fee receipts & reminders"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">
              School / College Name (Optional)
            </label>
            <input
              type="text"
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              placeholder="e.g. Dayawati Modi Public School"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Create Student Portal Password <span className="text-[#991B1B]">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Confirm Password <span className="text-[#991B1B]">*</span>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3 border border-[#E2E0D8] bg-[#FAF9F6] p-3.5 text-sm text-[#4B5563]">
          <input
            type="checkbox"
            checked={form.parentConsent}
            onChange={(e) => setForm({ ...form, parentConsent: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[#111111]"
          />
          <span>
            I confirm parent/guardian consent to store these student and guardian details solely for
            batch enrollment, academic updates, and fee communication at Vats Tuition Classes.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A] disabled:opacity-60"
        >
          {submitting ? "Submitting Registration..." : "Complete Registration"}
        </button>
      </form>
    </div>
  );
}
