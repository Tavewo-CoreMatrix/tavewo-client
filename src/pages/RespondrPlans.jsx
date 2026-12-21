import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Eye, EyeOff, Loader2, LogOut } from "lucide-react";
import { SUPPORT, telHref } from "../lib/support";
import { trackPurchase } from "../lib/campaign";
import {
  FAMILY_MAX_MEMBERS,
  FREE_RETENTION_DAYS,
  NYSC_INSTALLMENT_DAYS,
  PAID_RETENTION_MONTHS,
  PRICES,
  formatNaira,
  getNyscQuote,
  getStatus,
  isPlausibleCallUpNumber,
  planLabel,
  respondrConfigured,
  signIn,
  signOut,
  startCheckout,
  supabase,
  verifyPayment,
} from "../lib/respondr";

// respondRalert Plans: buy or manage a plan on the web, signed in with the
// same account as the app. Styled after the app's own Upgrade and NYSC
// screens (colours, type, rounded cards and the red 54px buttons).

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) : "";

function CheckRow({ children }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rr-primary/10">
        <Check size={11} strokeWidth={3.5} className="text-rr-primary" />
      </span>
      <span className="text-[13.5px] leading-5 text-rr-ink">{children}</span>
    </li>
  );
}

function PrimaryButton({ children, loading, disabled, onClick, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className="mt-5 flex h-[54px] w-full items-center justify-center rounded-[20px] bg-rr-primary text-[14px] font-bold text-white transition hover:brightness-95 active:scale-[0.99] disabled:opacity-50"
    >
      {loading ? <Loader2 size={20} className="animate-spin" /> : children}
    </button>
  );
}

function Card({ highlight, children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${highlight ? "border-rr-primary bg-rr-primary/5" : "border-rr-line bg-white"} ${className}`}
    >
      {children}
    </div>
  );
}

function Notice({ tone = "danger", children }) {
  const color = tone === "success" ? "text-rr-success" : "text-rr-danger";
  return <p className={`mt-4 text-center text-xs font-semibold ${color}`}>{children}</p>;
}

function PlanCard({ title, price, features, current, loading, buttonLabel, onPay }) {
  return (
    <Card highlight={current} className="mt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-bold text-rr-ink">{title}</h3>
        {current && (
          <span className="rounded-full bg-rr-primary/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-rr-primary">
            Current plan
          </span>
        )}
      </div>
      <p className="mt-1 text-[20px] font-extrabold text-rr-ink">{price}</p>
      <ul className="mt-4 space-y-3">
        {features.map((f) => (
          <CheckRow key={f}>{f}</CheckRow>
        ))}
      </ul>
      {!current && (
        <PrimaryButton loading={loading} onClick={onPay}>
          {buttonLabel}
        </PrimaryButton>
      )}
    </Card>
  );
}

function SignIn({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(email, password);
      onSignedIn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="mt-6">
      <h2 className="text-center text-2xl font-extrabold text-rr-ink">Sign in</h2>
      <p className="mt-1 text-center text-[13.5px] text-rr-muted">
        Use the email and password of your respondRalert account.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-rr-line p-3 text-[14.5px] text-rr-ink outline-none focus:border-rr-primary"
        />
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-rr-line p-3 pr-11 text-[14.5px] text-rr-ink outline-none focus:border-rr-primary"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-3 flex items-center text-rr-faint"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <PrimaryButton type="submit" loading={busy}>
          Sign in
        </PrimaryButton>
      </form>
      {error && <Notice>{error}</Notice>}
      <p className="mt-5 text-center text-[12.5px] leading-5 text-rr-muted">
        Forgot your password? Reset it in the respondRalert app, then come back here.
        <br />
        No account yet? <Link to="/respondralert" className="font-semibold text-rr-primary">Get the app</Link> and sign up first.
      </p>
    </Card>
  );
}

function Returned({ reference, onDone }) {
  const [state, setState] = useState({ phase: "checking" });

  useEffect(() => {
    let cancelled = false;
    verifyPayment(reference)
      .then((data) => {
        if (cancelled) return;
        let amountKobo;
        try {
          amountKobo = JSON.parse(sessionStorage.getItem("respondralert_checkout"))?.amountKobo;
          sessionStorage.removeItem("respondralert_checkout");
        } catch {
          // storage blocked
        }
        trackPurchase(amountKobo ? amountKobo / 100 : undefined, data.planType);
        setState({ phase: "done", data });
      })
      .catch((err) => !cancelled && setState({ phase: "failed", message: err.message }));
    return () => {
      cancelled = true;
    };
  }, [reference]);

  if (state.phase === "checking") {
    return (
      <Card className="mt-6 text-center">
        <Loader2 size={28} className="mx-auto animate-spin text-rr-primary" />
        <p className="mt-3 text-[14px] font-semibold text-rr-ink">Confirming your payment…</p>
        <p className="mt-1 text-[12.5px] text-rr-muted">This takes a few seconds. Please don't close this page.</p>
      </Card>
    );
  }

  if (state.phase === "failed") {
    return (
      <Card className="mt-6">
        <h2 className="text-[17px] font-bold text-rr-ink">We couldn't confirm the payment yet</h2>
        <p className="mt-2 text-[13.5px] leading-5 text-rr-muted">{state.message}</p>
        <p className="mt-2 text-[13.5px] leading-5 text-rr-muted">
          If money left your account, your plan turns on by itself within a few minutes. If it doesn't, contact us at{" "}
          <a href={`mailto:${SUPPORT.email}`} className="font-semibold text-rr-primary">{SUPPORT.email}</a> or{" "}
          <a href={telHref(SUPPORT.phones[0])} className="font-semibold text-rr-primary">{SUPPORT.phones[0]}</a>, with this
          reference: <span className="font-mono text-rr-ink">{reference}</span>
        </p>
        <PrimaryButton onClick={onDone}>Back to plans</PrimaryButton>
      </Card>
    );
  }

  const { data } = state;
  const plan = planLabel(data.planType === "family" ? "family_owner" : data.planType === "nysc" ? "nysc_camp" : data.planType);
  return (
    <Card highlight className="mt-6">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rr-primary/10">
        <Check size={24} strokeWidth={3} className="text-rr-primary" />
      </span>
      <h2 className="mt-3 text-center text-[20px] font-extrabold text-rr-ink">Payment received</h2>
      <p className="mt-1 text-center text-[13.5px] leading-5 text-rr-muted">
        Your {plan} plan is active{data.expiresAt ? ` until ${fmtDate(data.expiresAt)}` : ""}. Open the respondRalert app: it's
        already on, nothing else to do.
      </p>
      {data.inviteCode && (
        <div className="mt-4 rounded-2xl border border-rr-line bg-white p-4 text-center">
          <p className="text-[12.5px] text-rr-muted">Your Family invite code</p>
          <p className="mt-1 font-mono text-[22px] font-bold tracking-widest text-rr-ink">{data.inviteCode}</p>
          <p className="mt-1 text-[12px] text-rr-muted">
            Share it with up to {FAMILY_MAX_MEMBERS - 1} people. They enter it in the app under Join a Family plan.
          </p>
        </div>
      )}
      {data.nyscBalanceDue && (
        <p className="mt-4 rounded-2xl border border-rr-line bg-white p-4 text-[12.5px] leading-5 text-rr-muted">
          First payment received. Pay the balance on this page within {NYSC_INSTALLMENT_DAYS} days to keep your access for
          the full 12 months.
        </p>
      )}
      <PrimaryButton onClick={onDone}>Done</PrimaryButton>
    </Card>
  );
}

function Nysc({ balanceDue }) {
  const [callUp, setCallUp] = useState("");
  const [option, setOption] = useState("full");
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const valid = isPlausibleCallUpNumber(callUp);

  useEffect(() => {
    if (balanceDue) {
      getNyscQuote().then(setQuote);
      return undefined;
    }
    if (!valid) {
      setQuote(null);
      return undefined;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      const q = await getNyscQuote(callUp.trim());
      if (!cancelled) setQuote(q);
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [callUp, valid, balanceDue]);

  const full = quote?.fullKobo ?? 1_000_000;
  const part = quote?.installmentKobo ?? 750_000;
  const monthly = quote?.monthlyKobo ?? 125_000;
  const monthlyAvailable = quote?.monthlyAvailable !== false;

  const pay = async () => {
    setError("");
    setBusy(true);
    try {
      await startCheckout(
        balanceDue ? { plan: "nysc" } : { plan: "nysc", nyscCallUpNumber: callUp.trim(), nyscOption: option },
      );
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (balanceDue) {
    return (
      <Card highlight className="mt-4">
        <h3 className="text-[13.5px] font-bold text-rr-ink">NYSC Camp Package: balance to pay</h3>
        <p className="mt-1 text-[12.5px] leading-5 text-rr-muted">
          Your second payment keeps your access running for the full 12 months.
        </p>
        <PrimaryButton loading={busy} onClick={pay}>
          Pay the {formatNaira(part)} balance
        </PrimaryButton>
        {error && <Notice>{error}</Notice>}
      </Card>
    );
  }

  const options = [
    { key: "full", title: `Pay once: ${formatNaira(full)}`, note: "12 months, nothing more to pay" },
    { key: "installment", title: `Pay in two parts: ${formatNaira(part)} + ${formatNaira(part)}`, note: `Second part within ${NYSC_INSTALLMENT_DAYS} days` },
    ...(monthlyAvailable
      ? [{ key: "monthly", title: `Pay monthly: ${formatNaira(monthly)} a month`, note: "Up to 12 payments, stops by itself" }]
      : []),
  ];
  const label =
    option === "installment" ? `Pay ${formatNaira(part)} now` : option === "monthly" ? `Pay ${formatNaira(monthly)} a month` : `Pay ${formatNaira(full)}`;

  return (
    <Card className="mt-4 border-rr-primary/40 bg-rr-primary/5">
      <h3 className="text-[15px] font-bold text-rr-ink">NYSC Camp Package</h3>
      <p className="mt-1 text-[20px] font-extrabold text-rr-ink">
        From {formatNaira(monthly)} a month, or {formatNaira(full)} for 12 months
      </p>
      <ul className="mt-4 space-y-3">
        <CheckRow>Covers camp to Passing-Out Parade, a full 12 months</CheckRow>
        <CheckRow>Everything in Personal: Safety Timer, Evidence Vault, Silent trigger, Duress PIN</CheckRow>
        <CheckRow>Nothing renews after 12 months</CheckRow>
      </ul>

      <label className="mt-5 block text-[12.5px] font-semibold text-rr-ink" htmlFor="callup">
        Your NYSC call-up number
      </label>
      <input
        id="callup"
        placeholder="For example LA/26B/1234"
        value={callUp}
        onChange={(e) => setCallUp(e.target.value.toUpperCase())}
        className="mt-1.5 w-full rounded-md border border-rr-line bg-white p-3 text-[14.5px] text-rr-ink outline-none focus:border-rr-primary"
      />
      {callUp && !valid && <p className="mt-1.5 text-[12px] text-rr-muted">Enter it as it appears on your call-up letter.</p>}

      <div className="mt-4 space-y-2.5">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setOption(o.key)}
            className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left ${option === o.key ? "border-rr-primary bg-white" : "border-rr-line bg-white"}`}
          >
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${option === o.key ? "border-rr-primary" : "border-rr-faint"}`}>
              {option === o.key && <span className="h-2.5 w-2.5 rounded-full bg-rr-primary" />}
            </span>
            <span>
              <span className="block text-[13.5px] font-bold text-rr-ink">{o.title}</span>
              <span className="block text-[12px] text-rr-muted">{o.note}</span>
            </span>
          </button>
        ))}
      </div>

      <PrimaryButton loading={busy} disabled={!valid} onClick={pay}>
        {label}
      </PrimaryButton>
      {error && <Notice>{error}</Notice>}
    </Card>
  );
}

function Plans({ session, onSignOut }) {
  const [status, setStatus] = useState(null);
  const [billing, setBilling] = useState("monthly");
  const [busyPlan, setBusyPlan] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getStatus(session.user.id).then((s) => {
      if (cancelled) return;
      setStatus(s);
      if (s.billingInterval) setBilling(s.billingInterval);
    });
    return () => {
      cancelled = true;
    };
  }, [session.user.id]);

  const pay = async (plan) => {
    setError("");
    setBusyPlan(plan);
    try {
      await startCheckout({ plan, interval: billing });
    } catch (err) {
      setError(err.message);
      setBusyPlan(null);
    }
  };

  if (!status) {
    return <Loader2 size={28} className="mx-auto mt-16 animate-spin text-rr-primary" />;
  }

  const type = status.subscriptionType;
  const current = type === "premium" ? "personal" : type;
  const isMember = current === "family_member";
  const isNysc = current === "nysc_camp";
  const onInterval = (status.billingInterval || "monthly") === billing;

  return (
    <>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-rr-soft px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] text-rr-muted">{session.user.email}</p>
          <p className="text-[13.5px] font-bold text-rr-ink">
            {planLabel(current)}
            {status.isTrial ? " (free trial)" : ""}
            {status.isPremium && status.expiresAt ? (
              <span className="font-normal text-rr-muted"> · until {fmtDate(status.expiresAt)}</span>
            ) : null}
          </p>
        </div>
        <button onClick={onSignOut} className="flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-rr-muted hover:text-rr-ink">
          <LogOut size={15} /> Sign out
        </button>
      </div>

      {status.isTrial && (
        <Card highlight className="mt-4">
          <p className="text-[13px] leading-5 text-rr-muted">
            You're on a free trial of Personal until {fmtDate(status.expiresAt)}. Subscribe below to keep these features after
            that.
          </p>
        </Card>
      )}

      {status.nyscBalanceDue && <Nysc balanceDue />}

      {isMember && (
        <Card className="mt-4">
          <p className="text-[13px] text-rr-muted">You're already covered on someone else's Family plan.</p>
        </Card>
      )}
      {isNysc && !status.nyscBalanceDue && (
        <Card className="mt-4">
          <p className="text-[13px] text-rr-muted">
            You're on the NYSC Camp Package: full Personal features for your service year, no separate subscription needed.
          </p>
        </Card>
      )}

      <div className="mt-5 flex rounded-2xl border border-rr-line bg-white p-1">
        {["monthly", "annual"].map((o) => (
          <button
            key={o}
            onClick={() => setBilling(o)}
            className={`flex-1 rounded-xl py-2.5 text-[13px] font-bold ${billing === o ? "bg-rr-primary text-white" : "text-rr-muted"}`}
          >
            {o === "monthly" ? "Monthly" : "Annual · 2 months free"}
          </button>
        ))}
      </div>

      <PlanCard
        title="Personal"
        price={PRICES.personal[billing]}
        current={current === "personal" && !status.isTrial && onInterval}
        loading={busyPlan === "personal"}
        buttonLabel={`${current === "personal" && !status.isTrial ? "Switch" : "Subscribe"} · ${PRICES.personal[billing]}`}
        onPay={() => pay("personal")}
        features={[
          "Unlimited trusted contacts (free allows 2)",
          `Evidence kept up to ${PAID_RETENTION_MONTHS} months (free keeps ${FREE_RETENTION_DAYS} days)`,
          "Custom Safety Timer durations, not just the presets",
        ]}
      />
      <PlanCard
        title="Family"
        price={PRICES.family[billing]}
        current={current === "family_owner" && onInterval}
        loading={busyPlan === "family"}
        buttonLabel={`${current === "family_owner" ? "Switch" : "Subscribe"} · ${PRICES.family[billing]}`}
        onPay={() => pay("family")}
        features={[
          `Everything in Personal, shared with up to ${FAMILY_MAX_MEMBERS} people`,
          "Invite household members with a simple code, manage anytime in the app",
        ]}
      />
      {error && <Notice>{error}</Notice>}

      {!status.nyscBalanceDue && !isNysc && !isMember && current === "free" && <Nysc balanceDue={false} />}

      <Card className="mt-4">
        <h3 className="text-[14px] font-bold text-rr-ink">Always free, no matter what</h3>
        <ul className="mt-3 space-y-3.5">
          <CheckRow>SOS trigger: button, shake, duress PIN, safety timer</CheckRow>
          <CheckRow>Live location sharing and up to 2 trusted contacts</CheckRow>
          <CheckRow>Email alerts, incident history, nearby police and hospitals</CheckRow>
        </ul>
      </Card>
    </>
  );
}

export default function RespondrPlans() {
  const [params, setParams] = useSearchParams();
  const reference = params.get("reference") || params.get("trxref");
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    const previous = document.title;
    document.title = "respondRalert Plans | Personal safety app for Nigeria";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const clearReference = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const handleSignOut = useCallback(async () => {
    await signOut();
    setSession(null);
  }, []);

  const body = useMemo(() => {
    if (!respondrConfigured) {
      return (
        <Card className="mt-6">
          <p className="text-[13.5px] text-rr-muted">Plans can't be bought here just yet. Please check back soon.</p>
        </Card>
      );
    }
    if (session === undefined) return <Loader2 size={28} className="mx-auto mt-16 animate-spin text-rr-primary" />;
    if (!session) return <SignIn onSignedIn={() => supabase.auth.getSession().then(({ data }) => setSession(data.session))} />;
    if (reference) return <Returned reference={reference} onDone={clearReference} />;
    return <Plans session={session} onSignOut={handleSignOut} />;
  }, [session, reference, clearReference, handleSignOut]);

  return (
    <main className="min-h-screen bg-white px-5 pb-16 pt-8 font-rr text-rr-ink md:pt-12">
      <div className="mx-auto w-full max-w-md">
        <div className="flex justify-center">
          <Link to="/respondralert" aria-label="respondRalert home">
            <img src="/images/respondralert-logo.webp" alt="respondRalert" width="140" height="100" className="h-auto w-[120px]" />
          </Link>
        </div>
        <h1 className="mt-6 text-center font-rr-heading text-[24px] font-semibold text-rr-heading">respondRalert plans</h1>
        <p className="mt-1 text-center text-[13.5px] leading-5 text-rr-muted">
          Choose a plan for the respondRalert app. Your plan turns on in the app straight after you pay.
        </p>

        {body}

        <p className="mt-6 text-center text-[11px] text-rr-faint">Payments are processed securely by Paystack.</p>
        <p className="mt-2 text-center text-[11px] text-rr-faint">
          In immediate danger? Call 112 first. Questions?{" "}
          <a href={`mailto:${SUPPORT.email}`} className="underline">{SUPPORT.email}</a>
        </p>
      </div>
    </main>
  );
}
