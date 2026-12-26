import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Loader2, MapPin, Phone, Smartphone } from "lucide-react";
import { respondrConfigured, supabase } from "../lib/respondr";

// Live location for an SOS alert, opened by trusted contacts from the alert
// SMS or email (https://www.tavewo.com/r/<token>), with or without the app
// (Steve, 26 Dec 2026). Data comes from live_incident() in the respondRalert
// database: a first name, times and location points only. Visible for 24
// hours from the alert and 1 hour after it ends. respondRalert alerts the
// user's trusted contacts; it does not send the police or an ambulance.

const PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.tavewo.respondr&referrer=utm_source%3Dlive_alert%26utm_medium%3Dweb";
const REFRESH_MS = 15000;

export const isShareToken = (t) => /^[0-9a-f]{32}$/.test(t || "");

export function latestPoint(data) {
  const pts = data?.points || [];
  return pts.length ? pts[pts.length - 1] : data?.start || null;
}

export function agoText(iso, now = Date.now()) {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins === 1) return "1 minute ago";
  if (mins < 60) return `${mins} minutes ago`;
  const h = Math.floor(mins / 60);
  return h === 1 ? "about 1 hour ago" : `about ${h} hours ago`;
}

const timeText = (iso) =>
  iso ? new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" }) : "";

function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const previous = document.title;
    document.title = "respondRalert | Live location";
    return () => {
      meta.remove();
      document.title = previous;
    };
  }, []);
}

function InstallBanner({ name }) {
  return (
    <section className="mt-6 rounded-2xl bg-slate-900 p-5 text-white">
      <p className="font-semibold">Want {name || "them"} to be able to look out for you the same way?</p>
      <p className="mt-1 text-sm text-slate-300">
        Get respondRalert free. One tap sends your live location to the people you trust.
      </p>
      <a
        href={PLAY_URL}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900"
      >
        <Smartphone size={18} /> Get it on Google Play
      </a>
      <p className="mt-2 text-xs text-slate-400">iPhone version coming soon.</p>
    </section>
  );
}

export default function RespondrLive() {
  useNoIndex();
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    if (!respondrConfigured || !isShareToken(token)) {
      setData({ found: false });
      return;
    }
    const { data: d, error: e } = await supabase.rpc("live_incident", { p_token: token });
    if (e) setError("Couldn't load the location. Check your connection; this page tries again by itself.");
    else {
      setError("");
      setData(d);
    }
    setNow(Date.now());
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const live = Boolean(data?.live);
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [live, load]);

  const point = latestPoint(data);
  const mapsLink = point ? `https://www.google.com/maps?q=${point.lat},${point.lng}` : null;
  const embed = point ? `https://maps.google.com/maps?q=${point.lat},${point.lng}&z=16&output=embed` : null;

  return (
    <div className="bg-slate-50 px-4 pb-16 pt-24 md:pt-28">
      <div className="mx-auto max-w-2xl">
        {data === null ? (
          <Loader2 size={28} className="mx-auto mt-16 animate-spin text-slate-500" />
        ) : !data.found ? (
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h1 className="text-xl font-bold text-slate-900">This link isn&apos;t working</h1>
            <p className="mt-2 text-slate-600">
              Check that you opened the full link from the alert message. If you&apos;re worried about someone, call them now.
            </p>
          </section>
        ) : data.expired ? (
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h1 className="text-xl font-bold text-slate-900">This alert has ended</h1>
            <p className="mt-2 text-slate-600">
              Live location for {data.name}&apos;s alert is no longer shown. If you&apos;re still worried, call them.
            </p>
          </section>
        ) : (
          <>
            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${live ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
                {live ? "Alert active" : "Alert ended"}
              </p>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                {live ? `${data.name} may need help` : `${data.name}'s alert has ended`}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Alert sent at {timeText(data.triggeredAt)}
                {data.endedAt ? ` · ended at ${timeText(data.endedAt)}` : ""}
              </p>
              {data.label && (
                <p className="mt-3 flex items-start gap-2 text-slate-800">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-red-600" /> {data.label}
                </p>
              )}
              {point && (
                <p className="mt-1 text-sm text-slate-500">
                  Location updated {agoText(point.at, now)}
                  {live ? ". This page refreshes by itself." : "."}
                </p>
              )}
              {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
            </section>

            {embed && (
              <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-slate-200">
                <iframe title="Live location map" src={embed} className="h-80 w-full border-0 md:h-96" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            )}
            {mapsLink && (
              <a href={mapsLink} className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white">
                <MapPin size={18} /> Open in Google Maps
              </a>
            )}

            <section className="mt-6 rounded-2xl bg-white p-5 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200">
              <p className="flex items-center gap-2 font-semibold text-slate-900">
                <Phone size={16} /> What to do
              </p>
              <p className="mt-2">
                Try to call {data.name} first. respondRalert alerts the people they trust; it does not send the police or an ambulance.
                If you believe they are in danger and you can&apos;t reach them, call 112.
              </p>
            </section>
          </>
        )}
        <InstallBanner name={data?.found ? data.name : null} />
      </div>
    </div>
  );
}
