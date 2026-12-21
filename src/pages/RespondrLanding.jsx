import { SUPPORT, telHref } from "../lib/support";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AlarmClock, Archive, BellRing, Building2, EyeOff, GraduationCap, HeartPulse, Home, KeyRound, Lock, Mail, MapPin, Phone, ShieldCheck, Smartphone, Trash2, Truck, Users } from "lucide-react";
import HeroBanner from "../components/HeroBanner";
import Reveal from "../components/Reveal";
import QrCard from "../components/QrCard";

// Google Play link (public since December 2026). Empty shows
// "Coming soon to Google Play" instead.
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.tavewo.respondr";

const FEATURES = [
  { icon: BellRing, title: "SOS in one tap", text: "Alerts your trusted contacts with your live location, by email and app notification." },
  { icon: AlarmClock, title: "Safety Timer", text: "For an okada or taxi ride, a late walk home or a first meeting. If you don't check in with your PIN in time, the alert goes out by itself." },
  { icon: EyeOff, title: "Silent and duress alerts", text: "Trigger an alert without anyone noticing, or unlock with a duress PIN that looks normal but quietly calls for help." },
  { icon: Archive, title: "Evidence Vault", text: "Records audio during an alert and keeps it privately in your account, with the time and place." },
  { icon: MapPin, title: "Help nearby", text: "Find the nearest police station, hospital and fire service from where you are." },
  { icon: HeartPulse, title: "Medical ID", text: "Blood type, allergies and conditions shown to your contacts during an alert, if you choose to add them." },
];

const STEPS = [
  { title: "Add your trusted contacts", text: "Family or friends who should hear from you in an emergency." },
  { title: "Set your PIN", text: "Only your PIN cancels an alert, so nobody else can switch it off." },
  { title: "Press SOS or start a timer", text: "Your contacts get your location straight away, and updates while the alert is active." },
];

const PLANS = [
  { name: "Free", price: "₦0", points: ["SOS and Safety Timer", "2 trusted contacts", "Recordings kept 14 days"] },
  { name: "Personal", price: "₦2,500 a month", sub: "or ₦25,000 a year · 7-day free trial", points: ["More trusted contacts", "Recordings kept 6 months", "Everything in Free"] },
  { name: "Family", price: "₦5,000 a month", sub: "or ₦50,000 a year", points: ["Cover your household", "Recordings kept 6 months", "Everything in Personal"] },
  { name: "NYSC corps members", price: "From ₦1,250 a month", sub: "or ₦10,000 once for 12 months", points: ["For your service year", "Everything in Personal"] },
];

// Who else uses it: organisations that look after people.
const ORGS = [
  { icon: Building2, title: "Companies", text: "Field staff, drivers and people who travel or work late." },
  { icon: GraduationCap, title: "Schools and universities", text: "Students and staff on campus and on the way home." },
  { icon: Home, title: "Estates and residents' associations", text: "Residents and their families." },
  { icon: Truck, title: "Logistics and transport", text: "Riders and drivers out on the road." },
];

const PRIVACY = [
  { icon: KeyRound, text: "Only your PIN can cancel an alert, so nobody can switch it off for you." },
  { icon: Lock, text: "Your recordings stay private in your account." },
  { icon: HeartPulse, text: "Medical details are only shared if you choose to add them." },
  { icon: Trash2, text: "You can delete your account and data at any time." },
];

// An example of the email a trusted contact receives (the wording the app
// sends; the name, time and place here are made up).
function AlertEmailExample() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white text-left shadow-lg ring-1 ring-slate-200">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm">
        <p className="flex items-center gap-2 font-semibold text-ink"><Mail size={16} className="text-brand" /> SOS alert from Tolu Adeyemi at 9:42 PM</p>
        <p className="mt-0.5 text-slate-500">From: respondRalert · To: you</p>
      </div>
      <div className="space-y-3 px-5 py-5 text-slate-700">
        <p>Hi Kemi,</p>
        <p><strong>Tolu Adeyemi</strong> just triggered an SOS alert on respondRalert.</p>
        <p>Last known location: Ring Road, Ibadan</p>
        <p>Medical details are shared in the respondRalert app. Open the respondRalert app and tap this alert to view them.</p>
        <p><span className="font-semibold text-brand underline underline-offset-4">View on Google Maps</span></p>
        <p className="text-sm text-slate-500">This is an automated alert. Please try to reach them, or contact local emergency services if you can&apos;t.</p>
      </div>
    </div>
  );
}

function PlayButton({ className = "" }) {
  return PLAY_URL ? (
    <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-ink hover:bg-brand-light ${className}`}>
      <Smartphone size={20} /> Get it on Google Play
    </a>
  ) : (
    <span className={`inline-flex items-center gap-2 rounded-xl bg-white/15 px-6 py-3.5 font-semibold text-white ring-1 ring-white/30 ${className}`}>
      <Smartphone size={20} /> Coming soon to Google Play
    </span>
  );
}

export default function RespondrLanding() {
  useEffect(() => {
    const previous = document.title;
    document.title = "respondRalert | Personal safety app for Nigeria";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main>
      <HeroBanner
        logo={
          <span className="inline-flex rounded-2xl bg-white px-6 py-4 shadow-lg">
            <img src="/images/respondralert-logo.webp" alt="respondRalert: Because emergencies can't wait" width="180" height="128" className="h-auto w-[150px] md:w-[180px]" />
          </span>
        }
        eyebrow="by CoreMatrix, a division of TAVEWO Ventures Ltd"
        title="Help from the people who matter, fast" subtitle="A personal safety app for Nigeria. One tap sends your location to your trusted contacts, records what is happening, and keeps watch on risky trips.">
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PlayButton />
          <Link to="/respondralert/faq" className="inline-flex items-center rounded-xl px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">
            Questions and answers
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-300">iPhone: coming soon to the App Store.</p>
        <div className="mt-8 flex justify-center">
          <QrCard name="respondralert" svg="/images/qr-respondralert.svg" png="/images/qr-respondralert.png" caption="Opens respondRalert on Google Play." />
        </div>
      </HeroBanner>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">What respondRalert does</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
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
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">Ready in three steps</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <span className="text-4xl font-extrabold text-brand/25">{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-slate-700">
            <Users size={18} className="mr-1 inline" /> Your contacts don&apos;t need the app: they get the alert by email.
          </p>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <Reveal>
            <h2 className="text-2xl font-extrabold text-ink md:text-4xl">What your contacts see</h2>
            <p className="mt-4 text-slate-600">
              The moment you press SOS, each trusted contact gets an email with your name, where you are and a map link.
              Contacts who have the app also get a notification, and updates while the alert is active.
            </p>
            <p className="mt-3 text-sm text-slate-500">Example only: names, time and place are made up.</p>
          </Reveal>
          <Reveal>
            <AlertEmailExample />
          </Reveal>
        </div>
      </section>

      <section className="bg-navy px-5 py-16 text-white md:px-8 md:py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-extrabold md:text-4xl">Your safety and your privacy</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {PRIVACY.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 rounded-2xl bg-white/5 p-5 ring-1 ring-white/15">
                <Icon size={22} className="mt-0.5 shrink-0 text-eyebrow" />
                <span className="text-slate-200">{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link to="/respondr/privacy" className="font-semibold text-white underline underline-offset-4">Read the Privacy Policy</Link>
          </p>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">Plans</h2>
          <p className="mt-3 text-center text-slate-600">Paid securely through Paystack.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((p) => (
              <div key={p.name} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <h3 className="text-lg font-bold text-ink">{p.name}</h3>
                <p className="mt-2 text-2xl font-extrabold text-brand">{p.price}</p>
                {p.sub && <p className="text-sm text-slate-500">{p.sub}</p>}
                <ul className="mt-4 space-y-2 text-slate-700">
                  {p.points.map((t) => (
                    <li key={t} className="flex gap-2"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand" /> {t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/respondralert/plans" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark">
              Choose or manage your plan
            </Link>
            <p className="mt-2 text-sm text-slate-500">Sign in with your respondRalert account. Your plan turns on in the app straight away.</p>
          </div>
        </div>
      </section>

      <section className="bg-brand-light px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-extrabold text-ink md:text-4xl">For organisations</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            Looking after staff, students or residents? We can set up respondRalert for your group and show you how it works.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ORGS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="h-full rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                <Icon size={26} className="text-brand" />
                <h3 className="mt-3 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/respondralert/demo" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-semibold text-white hover:bg-brand-dark">
              Request a demo
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-3xl rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200">
          <h2 className="flex items-center gap-2 text-lg font-bold text-amber-900"><Phone size={20} /> In immediate danger? Call 112 first.</h2>
          <p className="mt-2 text-amber-900">
            respondRalert helps your trusted contacts reach you fast. It does not send the police, fire service or an ambulance, and it cannot guarantee help will arrive. It works alongside emergency services, not instead of them.
          </p>
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-slate-600">
          <Link to="/respondralert/faq" className="font-semibold text-brand underline underline-offset-4">Questions and answers</Link>
          {" · "}
          <Link to="/respondr/privacy" className="font-semibold text-brand underline underline-offset-4">Privacy Policy</Link>
          {" · "}
          <Link to="/respondr/delete-account" className="font-semibold text-brand underline underline-offset-4">Delete your account</Link>
          {" · "}
          <Link to="/contact" className="font-semibold text-brand underline underline-offset-4">Contact us</Link>
        </p>
        <p className="mx-auto mt-4 max-w-3xl text-center text-sm text-slate-500">
          Support: <a href={`mailto:${SUPPORT.email}`} className="font-semibold text-brand underline underline-offset-4">{SUPPORT.email}</a>
          {" · "}
          <a href={telHref(SUPPORT.phones[0])} className="font-semibold text-brand underline underline-offset-4">{SUPPORT.phones[0]}</a>
          {" · "}
          {SUPPORT.hours}
          <br />
          respondRalert is a product of {SUPPORT.company} (RC {SUPPORT.rcNumber}), {SUPPORT.address}.
        </p>
      </section>
    </main>
  );
}
