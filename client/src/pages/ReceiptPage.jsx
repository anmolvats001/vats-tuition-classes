import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import api from "../api/client";
import { formatDateIN, formatRupees, INSTITUTE_INFO } from "../constants/batches";

export default function ReceiptPage() {
  const { receiptNumber } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadReceipt() {
      try {
        const { data } = await api.get(`/receipts/${encodeURIComponent(receiptNumber)}`);
        if (active) setReceipt(data.receipt);
      } catch (err) {
        if (active) setError(err.message || "Receipt not found");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReceipt();
    return () => {
      active = false;
    };
  }, [receiptNumber]);

  if (loading) {
    return (
      <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
        Loading receipt...
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="space-y-4">
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-6 text-sm text-[#991B1B]">
          {error || "Receipt not found"}
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-[2px] border border-[#111111] px-4 py-2 text-sm font-medium text-[#111111]"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="no-print flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-[2px] border border-[#E2E0D8] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-medium text-[#FFFFFF]"
        >
          Print / Save PDF
        </button>
      </div>

      <article className="print-container border border-[#111111] bg-[#FFFFFF] p-8 text-[#111111]">
        <header className="border-b border-[#111111] pb-4 text-center">
          <h1 className="font-serif text-2xl font-bold uppercase tracking-wide">
            {INSTITUTE_INFO.name}
          </h1>
          <p className="mt-1 text-xs">{INSTITUTE_INFO.address}</p>
          <p className="mt-0.5 text-xs">
            Phone: 7983704504 (Anmol Vats) | 9389525789 (Nitisha Vats)
          </p>
          <p className="mt-3 inline-block border border-[#111111] px-3 py-0.5 text-xs font-semibold uppercase tracking-widest">
            Official Fee Receipt
          </p>
        </header>

        <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
          <div>
            <span className="text-[#4B5563]">Receipt No.: </span>
            <strong className="font-semibold">{receipt.receiptNumber}</strong>
          </div>
          <div>
            <span className="text-[#4B5563]">Payment Date: </span>
            <strong className="font-semibold">{formatDateIN(receipt.paidDate)}</strong>
          </div>
        </div>

        <table className="mt-5 w-full border-collapse border border-[#111111] text-sm">
          <tbody>
            <tr className="border-b border-[#E2E0D8]">
              <th className="w-44 bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Student Name
              </th>
              <td className="px-4 py-2.5 font-semibold">{receipt.studentName}</td>
            </tr>
            <tr className="border-b border-[#E2E0D8]">
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Registration ID
              </th>
              <td className="px-4 py-2.5">{receipt.registrationId}</td>
            </tr>
            <tr className="border-b border-[#E2E0D8]">
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Batch & Class
              </th>
              <td className="px-4 py-2.5">
                {receipt.studentClass} — {receipt.track}
              </td>
            </tr>
            <tr className="border-b border-[#E2E0D8]">
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Subjects
              </th>
              <td className="px-4 py-2.5">{receipt.subjects.join(", ")}</td>
            </tr>
            <tr className="border-b border-[#E2E0D8]">
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Parent / Guardian
              </th>
              <td className="px-4 py-2.5">
                {receipt.parentName} ({receipt.parentPhone})
              </td>
            </tr>
            <tr className="border-b border-[#E2E0D8]">
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Payment Mode
              </th>
              <td className="px-4 py-2.5">
                {receipt.mode}
                {receipt.utrNumber ? ` (UTR: ${receipt.utrNumber})` : ""}
              </td>
            </tr>
            <tr className="border-b border-[#111111]">
              <th className="bg-[#FAF9F6] px-4 py-3 text-left font-semibold">
                Amount Received
              </th>
              <td className="px-4 py-3 text-base font-bold">
                {formatRupees(receipt.amount)}
              </td>
            </tr>
            <tr>
              <th className="bg-[#FAF9F6] px-4 py-2.5 text-left font-medium text-[#4B5563]">
                Remaining Fee Balance
              </th>
              <td className="px-4 py-2.5 font-medium">{formatRupees(receipt.balanceDue)}</td>
            </tr>
          </tbody>
        </table>

        {receipt.note && (
          <p className="mt-4 text-xs text-[#4B5563]">
            Note: {receipt.note}
          </p>
        )}

        <footer className="mt-10 flex items-end justify-between border-t border-[#E2E0D8] pt-4 text-xs text-[#4B5563]">
          <span>Generated via Vats Tuition Classes Portal</span>
          <span className="font-medium text-[#111111]">Authorized Signatory</span>
        </footer>
      </article>
    </div>
  );
}
