import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeroBanner from "../components/HeroBanner";
import { submitContactForm } from "../lib/api";

// Short demo request for organisations (QA suggestion, Dec 2026). It goes to
// the same leads list and businessops@ email as the Contact Us form.
export const SECTORS = ["Company", "School", "Estate", "Logistics", "Hospital or clinic", "Government or NGO", "Other"];
export const TEAM_SIZES = ["1 to 10", "11 to 50", "51 to 200", "201 to 1,000", "Over 1,000"];

const EMPTY = { companyName: "", sector: "", fullName: "", phoneNumber: "", workEmail: "", teamSize: "", message: "", website: "" };
const input = "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand";
const label = "mb-1.5 block text-sm font-semibold text-ink";

export default function RespondrDemo() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [error, setError] = useState("");

  useEffect(() => {
    const previous = document.title;
    document.title = "respondRalert | Request a demo";
    return () => { document.title = previous; };
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!form.phoneNumber.trim() && !form.workEmail.trim()) {
      setError("Please enter a phone number or an email address.");
      return;
    }
    setStatus("sending");
    try {
      await submitContactForm({ ...form, source: "respondralert-demo", pageUrl: window.location.href });
      setStatus("sent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("error");
      setError(err.message);
    }
  }

  return (
    <main>
      <HeroBanner
        logo={
          <Link to="/respondralert" className="inline-flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-lg">
            <img src="/images/respondralert-mark.webp" alt="" width="34" height="40" className="h-10 w-auto" />
            <span className="text-xl font-extrabold text-ink">respond<span className="text-red-600">R</span>alert</span>
          </Link>
        }
        title="Request a demo"
        subtitle="For companies, schools, estates and logistics firms. Tell us a little about your organisation and we will arrange a walkthrough for your team."
      />
      <section className="px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-xl">
          {status === "sent" ? (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200" role="status">
              <h2 className="text-2xl font-bold text-ink">Thank you</h2>
              <p className="mt-3 text-slate-600">We have your request and will contact {form.fullName.split(" ")[0] || "you"} within one working day to arrange a walkthrough for {form.companyName}.</p>
              <Link to="/respondralert" className="mt-6 inline-block font-semibold text-brand underline underline-offset-4">Back to respondRalert</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-6 ring-1 ring-slate-200 md:p-8" noValidate>
              <div>
                <label htmlFor="demo-org" className={label}>Organisation name</label>
                <input id="demo-org" required maxLength={160} className={input} value={form.companyName} onChange={set("companyName")} placeholder="e.g. Bodija Estate Residents Association" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="demo-sector" className={label}>Sector</label>
                  <select id="demo-sector" required className={input} value={form.sector} onChange={set("sector")}>
                    <option value="">Choose…</option>
                    {SECTORS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="demo-size" className={label}>Team size</label>
                  <select id="demo-size" required className={input} value={form.teamSize} onChange={set("teamSize")}>
                    <option value="">Choose…</option>
                    {TEAM_SIZES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="demo-name" className={label}>Contact person</label>
                <input id="demo-name" required maxLength={120} autoComplete="name" className={input} value={form.fullName} onChange={set("fullName")} placeholder="Full name" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="demo-phone" className={label}>Phone</label>
                  <input id="demo-phone" type="tel" inputMode="tel" autoComplete="tel" className={input} value={form.phoneNumber} onChange={set("phoneNumber")} placeholder="0803 123 4567" />
                </div>
                <div>
                  <label htmlFor="demo-email" className={label}>Email</label>
                  <input id="demo-email" type="email" autoComplete="email" className={input} value={form.workEmail} onChange={set("workEmail")} placeholder="name@organisation.com" />
                </div>
              </div>
              <p className="-mt-2 text-xs text-slate-500">A phone number or an email is enough.</p>
              <div>
                <label htmlFor="demo-note" className={label}>Anything we should know? <span className="font-normal text-slate-500">(optional)</span></label>
                <textarea id="demo-note" rows={3} maxLength={1000} className={input} value={form.message} onChange={set("message")} placeholder="e.g. two gates, night guards, staff who travel" />
              </div>
              {/* Hidden from people; bots fill it in. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} className="hidden" aria-hidden="true" />
              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
              <button type="submit" disabled={status === "sending"} className="w-full rounded-xl bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
                {status === "sending" ? "Sending…" : "Request a demo"}
              </button>
              <p className="text-center text-xs text-slate-500">
                Just want the app for yourself? You don&apos;t need a demo: see <Link to="/respondralert" className="underline">respondRalert</Link>.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
