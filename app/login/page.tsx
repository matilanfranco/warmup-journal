"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [resetSent, setResetSent] = useState(false);

  const switchMode = (m: "login" | "reset") => {
    setMode(m); setError(""); setResetSent(false);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // After resetting, Firebase's page shows a "Continue" button back to the app.
      const settings = { url: `${window.location.origin}/login` };
      try {
        await sendPasswordResetEmail(auth, email.trim(), settings);
      } catch (err) {
        const code = (err as { code?: string }).code;
        // Domain not in Firebase's authorized list → send without the return link.
        if (code === "auth/unauthorized-continue-uri" || code === "auth/invalid-continue-uri") {
          await sendPasswordResetEmail(auth, email.trim());
        } else throw err;
      }
      setResetSent(true);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "auth/user-not-found") setResetSent(true); // don't reveal which emails have accounts
      else if (code === "auth/invalid-email") setError("That email doesn't look right.");
      else if (code === "auth/too-many-requests") setError("Too many tries. Wait a few minutes and try again.");
      else setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (err: any) {
      const msg = err.code === "auth/invalid-credential" || err.code === "auth/wrong-password"
        ? "Incorrect email or password."
        : err.code === "auth/user-not-found"
        ? "No account found with this email."
        : "Something went wrong. Try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F2EC] flex flex-col items-center justify-center px-6 pb-10">

      {/* Logo + brand */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-20 h-20 rounded-3xl overflow-hidden shadow-sm mb-4 border border-[rgba(44,95,63,0.1)]">
          <Image src="/icon.png" alt="The Daily Singer" width={80} height={80} className="w-full h-full object-cover" />
        </div>
        <h1
          className="text-[28px] text-[#1C2B22] leading-tight"
          style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontStyle: "italic" }}
        >
          The Daily Singer
        </h1>
        <p className="text-[12px] text-[#8FA896] tracking-[3px] uppercase font-medium mt-1">
          voice journal
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl border border-[rgba(44,95,63,0.1)] shadow-sm p-6">
        {mode === "login" ? (<>
        <h2
          className="text-[20px] text-[#1C2B22] mb-1"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Welcome back
        </h2>
        <p className="text-[13px] text-[#8FA896] mb-6">Sign in to your account.</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-[#5A7A65] uppercase tracking-wide block mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full bg-[#F5F2EC] border border-[rgba(44,95,63,0.15)] rounded-xl px-4 py-3 text-[14px] text-[#1C2B22] placeholder:text-[#B5C4B9] focus:outline-none focus:ring-2 focus:ring-[rgba(44,95,63,0.2)] focus:border-[#2C5F3F]"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#5A7A65] uppercase tracking-wide block mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#F5F2EC] border border-[rgba(44,95,63,0.15)] rounded-xl px-4 py-3 text-[14px] text-[#1C2B22] placeholder:text-[#B5C4B9] focus:outline-none focus:ring-2 focus:ring-[rgba(44,95,63,0.2)] focus:border-[#2C5F3F]"
            />
          </div>

          <div className="flex justify-end -mt-1">
            <button type="button" onClick={() => switchMode("reset")}
              className="text-[12px] text-[#5A7A65] hover:text-[#2C5F3F] hover:underline">
              Forgot your password?
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-[#2C5F3F] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-60 mt-2"
          >
            {loading ? "Signing in..." : "Sign in →"}
          </button>
        </form>
        </>) : (<>
        <h2 className="text-[20px] text-[#1C2B22] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
          Reset your password
        </h2>
        {resetSent ? (
          <div>
            <div className="rounded-2xl bg-[#EAF0EB] border border-[rgba(44,95,63,0.15)] px-4 py-4 mt-4 mb-5">
              <p className="text-[14px] font-semibold text-[#2C5F3F] mb-1">Check your email 💌</p>
              <p className="text-[13px] text-[#3D4A3E] leading-relaxed">
                If there&apos;s an account for <b>{email.trim()}</b>, you&apos;ll get a link to choose a new password.
                It can take a couple of minutes — check spam too.
              </p>
            </div>
            <button type="button" onClick={() => switchMode("login")}
              className="w-full h-12 rounded-full bg-[#2C5F3F] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform">
              Back to sign in
            </button>
          </div>
        ) : (
          <>
            <p className="text-[13px] text-[#8FA896] mb-6">Enter your email and we&apos;ll send you a link to choose a new one.</p>
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#5A7A65] uppercase tracking-wide block mb-1.5">Email</label>
                <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com" className="w-full bg-[#F5F2EC] border border-[rgba(44,95,63,0.15)] rounded-xl px-4 py-3 text-[14px] text-[#1C2B22] placeholder:text-[#B5C4B9] focus:outline-none focus:ring-2 focus:ring-[rgba(44,95,63,0.2)] focus:border-[#2C5F3F]" />
              </div>
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700">{error}</div>
              )}
              <button type="submit" disabled={loading}
                className="w-full h-12 rounded-full bg-[#2C5F3F] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform disabled:opacity-60 mt-2">
                {loading ? "Sending..." : "Send reset link →"}
              </button>
              <button type="button" onClick={() => switchMode("login")}
                className="w-full text-[13px] text-[#8FA896] hover:text-[#2C5F3F]">
                ← Back to sign in
              </button>
            </form>
          </>
        )}
        </>)}
      </div>

      <p className="text-[13px] text-[#8FA896] mt-5">
        Don't have an account?{" "}
        <Link href="/register" className="text-[#2C5F3F] font-semibold hover:underline">
          Create one
        </Link>
      </p>
    </main>
  );
}