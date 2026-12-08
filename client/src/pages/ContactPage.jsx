import { INSTITUTE_INFO } from "../constants/batches";

export default function ContactPage() {
  return (
    <div className="space-y-8">
      <section className="border-b border-[#E2E0D8] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
          Modinagar Centre
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#111111]">
          Contact & Location
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4B5563]">
          Parents and students are welcome to call or message on WhatsApp to discuss batch timings,
          syllabus coverage, or schedule an in-person visit.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6">
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Anmol Vats
          </h2>
          <p className="mt-1 text-xs uppercase tracking-wider text-[#4B5563]">
            Class 9–10 (Maths & Science), Class 11–12 (Chemistry), Coding Batches
          </p>
          <p className="mt-4 text-base font-medium text-[#111111]">+91 7983704504</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="tel:7983704504"
              className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-medium text-[#FFFFFF]"
            >
              Call 7983704504
            </a>
            <a
              href="https://wa.me/917983704504"
              target="_blank"
              rel="noreferrer"
              className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>

        <div className="border border-[#E2E0D8] bg-[#FFFFFF] p-6">
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Nitisha Vats
          </h2>
          <p className="mt-1 text-xs uppercase tracking-wider text-[#4B5563]">
            Class 1st to 8th (All Subjects)
          </p>
          <p className="mt-4 text-base font-medium text-[#111111]">+91 9389525789</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="tel:9389525789"
              className="rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-medium text-[#FFFFFF]"
            >
              Call 9389525789
            </a>
            <a
              href="https://wa.me/919389525789"
              target="_blank"
              rel="noreferrer"
              className="rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              Message on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <section className="border border-[#E2E0D8] bg-[#FFFFFF] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#111111]">
          Institute Address & Hours
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="font-medium text-[#111111]">Address</dt>
            <dd className="text-[#4B5563]">{INSTITUTE_INFO.address}</dd>
          </div>
          <div>
            <dt className="font-medium text-[#111111]">Coaching Hours</dt>
            <dd className="text-[#4B5563]">{INSTITUTE_INFO.hours}</dd>
          </div>
        </dl>
        <div className="mt-5">
          <a
            href={INSTITUTE_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-[2px] border border-[#111111] px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            Open Location on Google Maps
          </a>
        </div>
      </section>
    </div>
  );
}
