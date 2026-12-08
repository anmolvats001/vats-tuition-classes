import { Link } from "react-router";

export default function BatchesPage() {
  return (
    <div className="space-y-10">
      <section className="border-b border-[#E2E0D8] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
          Academic & Coding Schedule
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
          Batches & Timings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
          All classes are held offline in small groups at 242/2, Fafrana Road, Bhrampuri, Modinagar.
          Parents may speak directly with the concerned teacher before enrolling.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            1. Board Exam Rapid Syllabus Batch (Starts 25 December)
          </h2>
          <Link
            to="/register"
            className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-1.5 text-xs font-medium text-[#FFFFFF]"
          >
            Register for Rapid Batch
          </Link>
        </div>

        <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Timing</th>
                <th className="px-4 py-3 font-semibold">Days</th>
                <th className="px-4 py-3 font-semibold">Teacher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 10</td>
                <td className="px-4 py-3 text-[#111111]">Mathematics</td>
                <td className="px-4 py-3 text-[#4B5563]">5:00 PM – 6:00 PM</td>
                <td className="px-4 py-3 text-[#4B5563]">Mon–Sat</td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 10</td>
                <td className="px-4 py-3 text-[#111111]">Science</td>
                <td className="px-4 py-3 text-[#4B5563]">6:00 PM – 7:00 PM</td>
                <td className="px-4 py-3 text-[#4B5563]">Mon–Sat</td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 12</td>
                <td className="px-4 py-3 text-[#111111]">Chemistry</td>
                <td className="px-4 py-3 text-[#4B5563]">7:00 PM – 8:15 PM</td>
                <td className="px-4 py-3 text-[#4B5563]">Mon–Sat</td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-l-2 border-[#991B1B] bg-[#FFFFFF] p-4 text-sm text-[#4B5563]">
          <strong className="font-semibold text-[#111111]">Important Note:</strong> The December
          25 Rapid Syllabus Batch is strictly for Class 10 and Class 12 board students only (Class 11
          is not included in the December rapid batch). Focuses on high-weightage syllabus
          completion, previous year questions (PYQs), and weekly board-pattern written tests.
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            2. New Session (Starts in April)
          </h2>
          <Link
            to="/register"
            className="rounded-[2px] border border-[#111111] px-4 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            Register for April Session
          </Link>
        </div>

        <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Class / Program</th>
                <th className="px-4 py-3 font-semibold">Subjects Covered</th>
                <th className="px-4 py-3 font-semibold">Teacher</th>
                <th className="px-4 py-3 font-semibold">Timings & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 1st to 8th</td>
                <td className="px-4 py-3 text-[#111111]">All Subjects</td>
                <td className="px-4 py-3 text-[#111111]">Nitisha Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">
                  3:00 PM – 6:00 PM (Daily concept building, homework discipline, and test prep)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 9 & 10</td>
                <td className="px-4 py-3 text-[#111111]">Mathematics & Science</td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">Evening batches (NCERT + extra practice)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Class 11 & 12</td>
                <td className="px-4 py-3 text-[#111111]">Chemistry</td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">
                  Evening batches (Organic, Inorganic & Physical Chemistry)
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">Coding & Tech Batches</td>
                <td className="px-4 py-3 text-[#111111]">
                  Computer Science, DSA, Web Development, Java & Spring Boot
                </td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">
                  Project-oriented practical sessions for school & college learners
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="border border-[#E2E0D8] bg-[#FFFFFF] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#111111]">
          Fee & Fair Refund Policy
        </h2>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#4B5563]">
          <p>
            Fees depend on the selected class, subjects, and batch track and are confirmed with the
            parent or guardian before classes begin. Payments can be made via Cash at the centre or
            via UPI QR through the Student Portal, with an official receipt issued for every
            verified payment.
          </p>
          <p>
            We do not make unrealistic score guarantees. Student improvement depends on regular
            attendance, completing assigned homework, and taking weekly tests sincerely.
          </p>
          <p>
            <strong className="font-medium text-[#111111]">Fair Pro-Rata Refund:</strong> If a
            student needs to withdraw mid-course due to relocation, health, or genuine personal
            reasons, unused tuition fees for the remaining period are refunded on a fair pro-rata
            basis after deducting for the classes already attended.
          </p>
        </div>
      </section>
    </div>
  );
}
