// respondRalert accounts and payments for the Plans page
// (/respondralert/plans).
//
// Google Play does not allow the Android app to take payment for plans
// outside Google Play billing, so people buy plans here instead, signed in
// with the same respondRalert account. The plan turns on in the app.
//
// Uses the respondRalert Supabase project's PUBLIC values only (set in
// Vercel): VITE_RESPONDR_SUPABASE_URL and VITE_RESPONDR_SUPABASE_ANON_KEY.
// Prices, stages and checks are decided by the paystack-initialize and
// paystack-verify functions on the server, never here.
import { createClient } from "@supabase/supabase-js";

const URL_ = import.meta.env.VITE_RESPONDR_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_RESPONDR_SUPABASE_ANON_KEY;

export const respondrConfigured = Boolean(URL_ && ANON_KEY);

export const supabase = respondrConfigured
  ? createClient(URL_, ANON_KEY, {
      auth: { storageKey: "respondralert-web-auth", persistSession: true, detectSessionInUrl: false },
    })
  : null;

// Display prices. Kept in step with the app (src/lib/subscription.ts);
// the server decides what is actually charged.
export const PRICES = {
  personal: { monthly: "₦2,500/month", annual: "₦25,000/year" },
  family: { monthly: "₦5,000/month", annual: "₦50,000/year" },
};
export const FAMILY_MAX_MEMBERS = 6;
export const FREE_RETENTION_DAYS = 14;
export const PAID_RETENTION_MONTHS = 6;
export const NYSC_INSTALLMENT_DAYS = 45;

export function formatNaira(kobo) {
  return `₦${Math.round(kobo / 100).toLocaleString("en-NG")}`;
}

export function planLabel(type) {
  switch (type) {
    case "personal":
    case "premium":
      return "Personal";
    case "family_owner":
      return "Family";
    case "family_member":
      return "Family member";
    case "nysc_camp":
      return "NYSC Camp";
    default:
      return "Free";
  }
}

/** Same shape check the app and the server use for a call-up number. */
export function isPlausibleCallUpNumber(value) {
  const v = (value || "").trim().toUpperCase();
  return /^[A-Z0-9]+(\/[A-Z0-9]+){2,3}$/.test(v) && /\d/.test(v);
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    throw new Error(
      /invalid login/i.test(error.message)
        ? "That email and password don't match a respondRalert account."
        : error.message,
    );
  }
}

export async function signOut() {
  await supabase.auth.signOut();
}

/** The signed-in person's plan, read the same way the app reads it. */
export async function getStatus(userId) {
  const free = { subscriptionType: "free", isPremium: false, isTrial: false, expiresAt: null, billingInterval: null, nyscBalanceDue: false };
  const read = (cols) => supabase.from("profiles").select(cols).eq("id", userId).maybeSingle();
  let { data, error } = await read("is_premium, subscription_type, subscription_expires_at, billing_interval, nysc_balance_due, is_trial");
  // 42703 = a column doesn't exist yet in this database: fall back to the basics.
  if (error?.code === "42703") ({ data, error } = await read("is_premium, subscription_type, subscription_expires_at"));
  if (error || !data) return free;
  const notExpired = !data.subscription_expires_at || new Date(data.subscription_expires_at).getTime() > Date.now();
  const isPremium = Boolean(data.is_premium) && notExpired;
  return {
    subscriptionType: isPremium ? data.subscription_type || "personal" : "free",
    isPremium,
    isTrial: Boolean(data.is_trial) && isPremium,
    expiresAt: data.subscription_expires_at,
    billingInterval: data.billing_interval === "annual" || data.billing_interval === "monthly" ? data.billing_interval : null,
    nyscBalanceDue: Boolean(data.nysc_balance_due),
  };
}

async function errorText(error, fallback) {
  try {
    const body = await error?.context?.json?.();
    if (body?.error) return body.error;
  } catch {
    // not JSON
  }
  return fallback;
}

/** Prices for this call-up number (or the balance due), from the server. */
export async function getNyscQuote(callUpNumber) {
  const { data, error } = await supabase.functions.invoke("paystack-initialize", {
    body: { plan: "nysc", quote: true, nyscCallUpNumber: callUpNumber },
  });
  if (error || !data || typeof data.fullKobo !== "number") return null;
  return data;
}

/** Starts a Paystack checkout and sends the browser to it. */
export async function startCheckout({ plan, interval, nyscCallUpNumber, nyscOption }) {
  const { data, error } = await supabase.functions.invoke("paystack-initialize", {
    body: { plan, interval, nyscCallUpNumber, nyscOption, returnTo: "web" },
  });
  if (error || !data?.authorizationUrl) {
    throw new Error(await errorText(error, "Couldn't start the payment. Please try again."));
  }
  try {
    sessionStorage.setItem("respondralert_checkout", JSON.stringify({ plan, amountKobo: data.amountKobo }));
  } catch {
    // storage blocked
  }
  window.location.assign(data.authorizationUrl);
}

/** After Paystack sends the buyer back: confirms the payment on the server. */
export async function verifyPayment(reference) {
  const { data, error } = await supabase.functions.invoke("paystack-verify", { body: { reference } });
  if (error) throw new Error(await errorText(error, "We couldn't confirm the payment yet."));
  if (!data?.success) throw new Error(data?.reason || "The payment wasn't completed.");
  return data;
}
