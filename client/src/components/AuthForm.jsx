import { useState } from "react";
import { apiRequest } from "../api";

export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const inputCls = "w-full border border-gray-300 rounded px-3 py-2 bg-white";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(form),
      });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-1">
          Warehouse Inventory
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Sign in to manage your stock
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <input
              className={inputCls}
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          <input
            className={inputCls}
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className={inputCls}
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded px-3 py-2">
            {mode === "login" ? "Log In" : "Create Account"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-4">
          {mode === "login"
            ? "Don't have an account? "
            : "Already have an account? "}
          <button
            className="text-blue-700 font-semibold"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}
