"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

function LoginForm() {
  const router = useRouter();
  const { login, register, isLoading, error, clearError } = useAuthStore();

  const [mode, setMode] = useState("login"); // login | register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    clearError();

    if (!email || !password) {
      setLocalError("Please fill in all fields");
      return;
    }

    if (mode === "register" && !name) {
      setLocalError("Please enter your name");
      return;
    }

    try {
      if (mode === "register") {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      router.push("/dashboard");
    } catch (err) {
      setLocalError(err.message);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-[#0f0f0f] rounded-2xl border border-white/10 p-8">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-9 w-9 rounded-lg overflow-hidden bg-white flex-shrink-0">
            <img src="/logo.png" alt="ACME" className="w-full h-full object-contain p-0.5" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold uppercase tracking-widest text-white">
              ACME
            </span>
            <span className="text-sm font-bold uppercase tracking-widest text-[#ff1a1a]">
              ANIMA
            </span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#f5f5f5] mb-2">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-[#8a8a8a] text-sm">
            {mode === "login"
              ? "Log in to your Anima account"
              : "Start your personal life OS"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {(localError || error) && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
              {localError || error}
            </div>
          )}

          {mode === "register" && (
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#c4c4c4] mb-1.5"
              >
                Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1a1a1a] text-[#f5f5f5] focus:outline-none focus:ring-2 focus:ring-[#ff1a1a]/20 focus:border-[#ff1a1a] transition-all placeholder:text-[#4a4a4a] disabled:opacity-50"
                placeholder="Your name"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#c4c4c4] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
              className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1a1a1a] text-[#f5f5f5] focus:outline-none focus:ring-2 focus:ring-[#ff1a1a]/20 focus:border-[#ff1a1a] transition-all placeholder:text-[#4a4a4a] disabled:opacity-50"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#c4c4c4] mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              className="w-full px-4 py-3 border border-white/10 rounded-xl bg-[#1a1a1a] text-[#f5f5f5] focus:outline-none focus:ring-2 focus:ring-[#ff1a1a]/20 focus:border-[#ff1a1a] transition-all placeholder:text-[#4a4a4a] disabled:opacity-50"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#ff1a1a] hover:bg-[#cc0000] text-white font-semibold py-3 px-4 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#ff1a1a]/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading
              ? mode === "login"
                ? "Logging in..."
                : "Creating account..."
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>

        {/* Toggle */}
        <div className="mt-6 text-center text-sm">
          {mode === "login" ? (
            <>
              <span className="text-[#8a8a8a]">{"Don't have an account? "}</span>
              <button
                onClick={() => {
                  setMode("register");
                  setLocalError("");
                  clearError();
                }}
                className="text-[#ff1a1a] hover:text-[#cc0000] font-semibold"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              <span className="text-[#8a8a8a]">Already have an account? </span>
              <button
                onClick={() => {
                  setMode("login");
                  setLocalError("");
                  clearError();
                }}
                className="text-[#ff1a1a] hover:text-[#cc0000] font-semibold"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>

      {/* Back to home */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-xs text-[#555] hover:text-[#8a8a8a] transition-colors"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md">
          <div className="bg-[#0f0f0f] rounded-2xl border border-white/10 p-8 text-center">
            <div className="h-10 w-10 border-3 border-[#ff1a1a] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="mt-4 text-[#8a8a8a]">Loading...</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
