export default function StatusBadge({ status }) {
  const styles = {
    Paid: "border-[#166534]/30 bg-[#F0FDF4] text-[#166534]",
    Verified: "border-[#166534]/30 bg-[#F0FDF4] text-[#166534]",
    Active: "border-[#166534]/30 bg-[#F0FDF4] text-[#166534]",
    Partial: "border-[#B8860B]/40 bg-[#FEFCE8] text-[#854D0E]",
    Pending: "border-[#B8860B]/40 bg-[#FEFCE8] text-[#854D0E]",
    "Verification Pending": "border-[#B8860B]/40 bg-[#FEFCE8] text-[#854D0E]",
    "Pending Verification": "border-[#B8860B]/40 bg-[#FEFCE8] text-[#854D0E]",
    Due: "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]",
    Overdue: "border-[#991B1B]/50 bg-[#FEF2F2] text-[#991B1B]",
    Rejected: "border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B]",
    Completed: "border-[#E2E0D8] bg-[#F3F1EA] text-[#4B5563]"
  };

  const cls = styles[status] || "border-[#E2E0D8] bg-[#FFFFFF] text-[#4B5563]";

  return (
    <span
      className={`inline-block rounded-[2px] border px-2 py-0.5 text-xs font-medium tracking-wide ${cls}`}
    >
      {status}
    </span>
  );
}
