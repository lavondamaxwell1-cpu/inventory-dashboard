import { useState } from "react";
import { apiRequest } from "../api";

const features = [
  "Stock in and out in seconds",
  "Low-stock warnings before you run out",
  "Recent activity history for every change",
];

const previewItems = [
  { name: "Work Gloves", sku: "GLV-100", quantity: 25, status: "In stock" },
  { name: "Safety Vests", sku: "VST-204", quantity: 4, status: "Low stock" },
  { name: "Packing Tape", sku: "TPE-318", quantity: 48, status: "In stock" },
];

export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:ring-4 focus:ring-teal-700/10";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(form),
      });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4efe6] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col lg:grid lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative order-2 overflow-hidden bg-[#123332] px-6 py-10 text-white sm:px-10 lg:order-1 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:px-14 lg:py-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-[#123332] shadow-lg">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
                  <path d="m3 8 9 5 9-5" />
                  <path d="M12 13v8" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                  Warehouse
                </p>
                <p className="text-lg font-extrabold leading-tight">
                  Inventory Dashboard
                </p>
              </div>
            </div>

            <div className="mt-12 max-w-xl lg:mt-16">
              <h1 className="text-4xl font-black leading-tight sm:text-5xl">
                Know what&apos;s on the shelf before it runs out.
              </h1>
              <p className="mt-5 text-base leading-7 text-teal-50/80">
                Keep counts accurate, spot low items early, and see every stock
                change without digging through spreadsheets.
              </p>

              <ul className="mt-8 space-y-3">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-amber-300">
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    </span>
                    <span className="font-medium text-teal-50">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 hidden max-w-xl rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur sm:block">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
                  Stock preview
                </p>
                <p className="text-xs text-teal-50/70">Live counts</p>
              </div>

              {previewItems.map((item) => (
                <div
                  key={item.sku}
                  className="flex items-center justify-between gap-4 border-t border-white/10 py-3 first:border-t-0"
                >
                  <div>
                    <p className="font-bold">{item.name}</p>
                    <p className="text-xs text-teal-50/65">{item.sku}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-extrabold">
                      {item.quantity}
                    </span>
                    <span
                      className={
                        item.status === "Low stock"
                          ? "rounded-full bg-red-400/20 px-2.5 py-1 text-xs font-bold text-red-200"
                          : "rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-bold text-emerald-200"
                      }
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 mt-10 hidden text-sm text-teal-50/60 lg:block">
            Built for busy stockrooms, small warehouses, and teams that need
            answers fast.
          </p>
        </section>

        <section className="order-1 flex items-center justify-center px-4 py-10 sm:px-8 lg:order-2 lg:min-h-screen">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-xl ring-1 ring-black/5 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </p>
            <h2 className="mt-2 text-3xl font-black">
              {mode === "login" ? "Sign in" : "Get started"}
            </h2>
            <p className="mt-2 leading-6 text-slate-500">
              {mode === "login"
                ? "Pick up right where your last count left off."
                : "Set up your account and start tracking stock."}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {mode === "register" && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">
                    Name
                  </span>
                  <input
                    className={inputCls}
                    placeholder="Your name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Email
                </span>
                <input
                  className={inputCls}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Password
                </span>
                <div className="relative">
                  <input
                    className={`${inputCls} pr-16`}
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-teal-800 hover:text-teal-950"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>

              {error && (
                <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-100">
                  {error}
                </p>
              )}

              <button
                className="w-full rounded-xl bg-amber-600 px-4 py-3.5 font-extrabold text-white shadow-lg shadow-amber-600/20 transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={loading}
              >
                {loading
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              {mode === "login"
                ? "Don't have an account? "
                : "Already have an account? "}
              <button
                type="button"
                className="font-extrabold text-teal-800 hover:text-teal-950"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                }}
              >
                {mode === "login" ? "Sign up" : "Sign in"}
              </button>
            </p>

            <p className="mt-6 text-center text-xs text-slate-400">
              Your inventory stays tied to your account.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
