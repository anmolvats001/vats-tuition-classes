import { useEffect, useState } from "react";
import { Link } from "react-router";
import api from "../api/client";
import { formatDateIN } from "../constants/batches";
import TeacherPortrait from "../components/TeacherPortrait";

export default function HomePage() {
  const [updates, setUpdates] = useState([]);
  const [loadingUpdates, setLoadingUpdates] = useState(true);
  const [updatesError, setUpdatesError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadUpdates() {
      try {
        const { data } = await api.get("/updates");
        if (active) {
          setUpdates(data.updates || []);
        }
      } catch (err) {
        if (active) {
          setUpdatesError(err.message || "Could not load notices");
        }
      } finally {
        if (active) setLoadingUpdates(false);
      }
    }
    loadUpdates();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-12">
      <section className="border-b border-[#E2E0D8] pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
          Bhrampuri, Modinagar
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
          Vats Tuition Classes — Bhrampuri, Modinagar
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4B5563]">
          Small-batch home tuition for Class 1 to 12 and practical Coding instruction at 242/2,
          Fafrana Road. Focused concept clarity, regular written tests, and direct attention from
          the teachers who run every batch.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/register"
            className="rounded-[2px] border border-[#111111] bg-[#111111] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A]"
          >
            Register for a Batch
          </Link>
          <Link
            to="/batches"
            className="rounded-[2px] border border-[#E2E0D8] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#111111] hover:border-[#111111]"
          >
            View Batches & Timings
          </Link>
        </div>
      </section>

      <section aria-labelledby="notice-board-heading">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#E2E0D8] pb-2">
          <h2 id="notice-board-heading" className="font-serif text-2xl font-semibold text-[#111111]">
            Current Updates & Notice Board
          </h2>
          <span className="text-xs text-[#4B5563]">Live institute notices</span>
        </div>

        {loadingUpdates ? (
          <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
            Loading notices...
          </div>
        ) : updatesError ? (
          <div className="border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
            {updatesError}
          </div>
        ) : updates.length === 0 ? (
          <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6 text-sm text-[#4B5563]">
            No notices posted yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E0D8] border border-[#E2E0D8] bg-[#FFFFFF]">
            {updates.map((item) => (
              <article key={item._id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-[#4B5563]">
                    {formatDateIN(item.createdAt)}
                  </span>
                  <span className="text-[#E2E0D8]">|</span>
                  <span className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-2 py-0.5 font-medium text-[#111111]">
                    {item.category}
                  </span>
                  {item.isPinned && (
                    <span className="rounded-[2px] border border-[#B8860B]/40 bg-[#FEFCE8] px-2 py-0.5 font-medium text-[#854D0E]">
                      Pinned
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-serif text-lg font-semibold text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">{item.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="teachers-heading">
        <div className="mb-6 border-b border-[#E2E0D8] pb-2">
          <h2 id="teachers-heading" className="font-serif text-2xl font-semibold text-[#111111]">
            Meet the Teachers
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <article className="border border-[#E2E0D8] bg-[#FFFFFF] p-5">
            <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
              <TeacherPortrait
                src="/images/anmol.jpg"
                alt="Anmol Vats"
                initials="AV"
                subtitle="Anmol Vats"
              />
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#111111]">Anmol Vats</h3>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                  4 Years Teaching Experience
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                  Teaches <strong className="font-medium text-[#111111]">Class 9 & 10</strong>{" "}
                  (Mathematics & Science),{" "}
                  <strong className="font-medium text-[#111111]">Class 11 & 12</strong> (Chemistry),
                  and <strong className="font-medium text-[#111111]">Coding</strong> (Computer
                  Science, DSA, Web Development, Java & Spring Boot).
                </p>
                <p className="mt-3 text-xs text-[#4B5563]">
                  Phone:{" "}
                  <a href="tel:7983704504" className="font-medium text-[#111111] underline">
                    7983704504
                  </a>
                </p>
              </div>
            </div>
          </article>

          <article className="border border-[#E2E0D8] bg-[#FFFFFF] p-5">
            <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
              <TeacherPortrait
                src="/images/nitisha.jpg"
                alt="Nitisha Vats"
                initials="NV"
                subtitle="Nitisha Vats"
                objectPosition="object-[50%_35%]"
              />
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#111111]">Nitisha Vats</h3>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#B8860B]">
                  More Than 5 Years Teaching Experience
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                  Teaches <strong className="font-medium text-[#111111]">Class 1st to 8th</strong>{" "}
                  (All Subjects — daily concept building, homework discipline, and exam
                  preparation).
                </p>
                <p className="mt-3 text-xs text-[#4B5563]">
                  Phone:{" "}
                  <a href="tel:9389525789" className="font-medium text-[#111111] underline">
                    9389525789
                  </a>
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="batches-summary-heading">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#E2E0D8] pb-2">
          <h2 id="batches-summary-heading" className="font-serif text-2xl font-semibold text-[#111111]">
            Active & Upcoming Batches
          </h2>
          <Link to="/batches" className="text-sm font-medium text-[#111111] underline">
            Full schedule & policy
          </Link>
        </div>

        <div className="overflow-x-auto border border-[#E2E0D8] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E0D8] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#4B5563]">
                <th className="px-4 py-3 font-semibold">Batch / Track</th>
                <th className="px-4 py-3 font-semibold">Classes & Subjects</th>
                <th className="px-4 py-3 font-semibold">Teacher</th>
                <th className="px-4 py-3 font-semibold">Timing</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0D8]">
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">
                  Board Exam Rapid Batch
                  <div className="text-xs font-normal text-[#991B1B]">Starts 25 December</div>
                </td>
                <td className="px-4 py-3 text-[#4B5563]">
                  Class 10 (Maths, Science) & Class 12 (Chemistry) only
                </td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">5:00 PM – 8:15 PM (Mon–Sat)</td>
                <td className="px-4 py-3 text-right">
                  <Link to="/register" className="font-medium text-[#111111] underline">
                    Register
                  </Link>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">
                  April New Session
                  <div className="text-xs font-normal text-[#4B5563]">Starts in April</div>
                </td>
                <td className="px-4 py-3 text-[#4B5563]">Class 1st to 8th (All Subjects)</td>
                <td className="px-4 py-3 text-[#111111]">Nitisha Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">3:00 PM – 6:00 PM</td>
                <td className="px-4 py-3 text-right">
                  <Link to="/register" className="font-medium text-[#111111] underline">
                    Register
                  </Link>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">
                  April New Session
                  <div className="text-xs font-normal text-[#4B5563]">Starts in April</div>
                </td>
                <td className="px-4 py-3 text-[#4B5563]">
                  Class 9 & 10 (Maths & Science), Class 11 & 12 (Chemistry)
                </td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">Evening Batches</td>
                <td className="px-4 py-3 text-right">
                  <Link to="/register" className="font-medium text-[#111111] underline">
                    Register
                  </Link>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[#111111]">
                  Coding & Tech Batches
                  <div className="text-xs font-normal text-[#4B5563]">April Session</div>
                </td>
                <td className="px-4 py-3 text-[#4B5563]">
                  Computer Science, DSA, Web Dev, Java & Spring Boot
                </td>
                <td className="px-4 py-3 text-[#111111]">Anmol Vats</td>
                <td className="px-4 py-3 text-[#4B5563]">Scheduled Slots</td>
                <td className="px-4 py-3 text-right">
                  <Link to="/register" className="font-medium text-[#111111] underline">
                    Register
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
