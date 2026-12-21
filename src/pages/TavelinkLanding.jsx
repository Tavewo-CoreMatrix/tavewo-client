import { useEffect } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Banknote, Briefcase, ExternalLink, FileText, Gift, MapPin, Search, UserCheck } from "lucide-react";
import HeroBanner from "../components/HeroBanner";
import Reveal from "../components/Reveal";import QrCard from "../components/QrCard";


// TaveLink lives at tavelink.com. This page introduces it and sends
// people there.
const SITE = "https://www.tavelink.com";

const CITIES = ["Ibadan", "Lagos", "Abeokuta", "Ota"];

const SEEKERS = [
  { icon: BadgeCheck, title: "Verified employers", text: "Every employer is checked by CAC number, TIN and address before their jobs go live." },
  { icon: Banknote, title: "Pay shown on every job", text: "No hidden details: you see what a job pays before you apply." },
  { icon: FileText, title: "Free CV builder", text: "Make a clean, professional CV in minutes and download it." },
  { icon: Search, title: "Free for job seekers, always", text: "Search, apply and get job alerts at no cost." },
];

const EMPLOYERS = [
  { icon: Gift, title: "First job post free", text: "From 16 December 2026 to 16 March 2027, for every verified business." },
  { icon: UserCheck, title: "Find candidates", text: "Search candidate profiles and unlock their contact details with FastTrack." },
  { icon: Briefcase, title: "Manage applications", text: "See who applied to each job and keep your hiring in one place." },
];

// The TaveLink logo animation (from the brand pack). Plays once, muted, and
// stops on the logo. People who ask for less motion see the logo only.
function TavelinkIntro() {
  const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const size = "block h-auto w-[300px] md:w-[400px] aspect-video";
  if (still) {
    return <img src="/images/tavelink-intro-poster.jpg" alt="TaveLink: Smart Hiring. Better Opportunities." width="1280" height="720" className={size} />;
  }
  return (
    <video
      className={size}
      src="/images/tavelink-intro.mp4"
      poster="/images/tavelink-intro-poster.jpg"
      autoPlay
      muted
      playsInline
      preload="auto"
      aria-label="TaveLink: Smart Hiring. Better Opportunities."
    />
  );
}

function SiteButton({ path = "", children, variant = "light" }) {
  const styles =
    variant === "light"
      ? "bg-white text-ink hover:bg-brand-light"
      : "bg-brand-dark text-white hover:bg-navy";
  return (
    <a
      href={`${SITE}${path}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-semibold ${styles}`}
    >
      {children} <ExternalLink size={18} />
    </a>
  );
}

export default function TavelinkLanding() {
  useEffect(() => {
    const previous = document.title;
    document.title = "TaveLink | Real jobs, verified employers | TAVEWO";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className="tavelink-theme">
      <HeroBanner
        logo={
          <span className="inline-flex overflow-hidden rounded-2xl bg-white shadow-lg">
            <TavelinkIntro />
          </span>
        }
        eyebrow="by CoreMatrix, a division of TAVEWO Ventures Ltd"
        title="Real jobs. Verified employers. Across the South-West."
        subtitle="TaveLink connects job seekers with checked, genuine employers. Every job shows the pay, and it is free for job seekers."
      >
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/25">
          Now live
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <SiteButton path="/find-jobs">Find jobs</SiteButton>
          <a
            href={`${SITE}/hire-talent`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10"
          >
            Hire talent <ExternalLink size={18} />
          </a>
        </div>
        <div className="mt-8 flex justify-center">
          <QrCard name="tavelink" svg="/images/qr-tavelink.svg" png="/images/qr-tavelink.png" caption="Opens tavelink.com." />
        </div>
      </HeroBanner>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">For job seekers</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SEEKERS.map(({ icon: Icon, title, text }) => (
              <Reveal key={title}>
                <div className="h-full rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
                  <p className="mt-2 text-slate-600">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-light px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">For employers</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {EMPLOYERS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="h-full rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <Icon size={26} className="text-brand" />
                <h3 className="mt-3 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <SiteButton path="/hire-talent" variant="dark">Post a job on TaveLink</SiteButton>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-extrabold text-ink md:text-4xl">Launch cities</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {CITIES.map((c) => (
              <span key={c} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-ink ring-1 ring-slate-200">
                <MapPin size={18} className="text-brand" /> {c}
              </span>
            ))}
          </div>
          <div className="mt-12 rounded-2xl bg-navy px-6 py-10 text-white">
            <h3 className="text-xl font-extrabold md:text-2xl">Visit TaveLink</h3>
            <p className="mt-2 text-slate-300">Search jobs, build your CV or post a job at tavelink.com.</p>
            <div className="mt-6">
              <SiteButton>Go to tavelink.com</SiteButton>
            </div>
          </div>
          <p className="mt-8 text-slate-600">
            <Link to="/products" className="font-semibold text-brand underline underline-offset-4">All TAVEWO products</Link>
            {" · "}
            <Link to="/contact" className="font-semibold text-brand underline underline-offset-4">Contact us</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
