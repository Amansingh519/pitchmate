"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Sparkles, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginWithGoogle, loginWithEmail, signupWithEmail } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (isSignUp) await signupWithEmail(email, password, name);
      else await loginWithEmail(email, password);
      router.push("/dashboard");
    } catch (err) { setError(err.message || "Authentication failed."); }
    finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(""); setLoading(true);
    try { await loginWithGoogle(); router.push("/dashboard"); }
    catch (err) { setError(err.message || "Google Sign-In failed."); }
    finally { setLoading(false); }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#070514] via-[#0b0821] to-[#04030a] px-4 text-zinc-100">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-[110px]" />
        <span className="absolute -right-16 top-1/4 h-80 w-80 rounded-full bg-purple-600/15 blur-[120px]" />
        <span className="absolute bottom-[-8rem] left-1/3 h-72 w-72 rounded-full bg-orange-500/10 blur-[110px]" />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-400/30 to-violet-500/20 text-white shadow-[0_0_30px_rgba(124,58,237,0.3)]">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Welcome to PitchMate AI</h1>
          <p className="mt-2 bg-gradient-to-r from-violet-200 to-cyan-200 bg-clip-text text-sm text-transparent">Sign in to access your AI career & pitch suite</p>
        </div>

        <div className="glass-surface rounded-3xl bg-white/[0.045] p-6 sm:p-8">
          <div className="mb-6 flex rounded-xl border border-white/[0.08] bg-black/20 p-1.5">
            <button type="button" onClick={() => { setIsSignUp(false); setError(""); }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${!isSignUp ? "bg-violet-500/20 text-violet-100 shadow-[inset_0_0_0_1px_rgba(167,139,250,0.2)]" : "text-zinc-400 hover:text-white"}`}>
              Sign In
            </button>
            <button type="button" onClick={() => { setIsSignUp(true); setError(""); }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${isSignUp ? "bg-violet-500/20 text-violet-100 shadow-[inset_0_0_0_1px_rgba(167,139,250,0.2)]" : "text-zinc-400 hover:text-white"}`}>
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
              <AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span>
            </div>
          )}

          <button onClick={handleGoogle} disabled={loading}
            className="mb-6 flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-white/[0.08]">
            Continue with Google
          </button>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1.5">Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="John Doe"
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm" />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com"
                className="glass-input w-full rounded-xl px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase mb-1.5">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                className="glass-input w-full rounded-xl px-4 py-3 text-sm" />
            </div>
            <button type="submit" disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200/20 bg-gradient-to-r from-indigo-600/90 to-violet-600/90 px-4 py-3.5 font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.2)] transition hover:brightness-110">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{isSignUp ? "Create Account" : "Sign In"} <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
